import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { readFileSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { parseArgs } from "../dist/args.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cli = join(root, "dist", "cli.js");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

function run(args, { env = {}, input = "" } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [cli, ...args], {
      env: { PATH: process.env.PATH, ...env },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("close", (code) => resolve({ code, stdout, stderr }));
    child.stdin.end(input);
  });
}

// ---------- CLI flags ----------

test("--version prints the package version", async () => {
  const r = await run(["--version"]);
  assert.equal(r.code, 0);
  assert.equal(r.stdout.trim(), pkg.version);
  const r2 = await run(["-v"]);
  assert.equal(r2.stdout.trim(), pkg.version);
});

test("--help prints usage, options and the Meme MCP link", async () => {
  const r = await run(["--help"]);
  assert.equal(r.code, 0);
  for (const s of ["--api-key", "--version", "--help", "MEMELABS_API_KEY", "https://www.memelabs.dev/api/mcp", "https://www.memelabs.dev/mcp"]) {
    assert.ok(r.stdout.includes(s), `help missing ${s}`);
  }
});

test("missing key exits 1 with a helpful message pointing to /mcp", async () => {
  const r = await run([]);
  assert.equal(r.code, 1);
  assert.equal(r.stdout, "");
  assert.match(r.stderr, /no Meme Labs API key/);
  assert.ok(r.stderr.includes("https://www.memelabs.dev/mcp"));
});

test("unknown option exits 2", async () => {
  const r = await run(["--nope"]);
  assert.equal(r.code, 2);
  assert.match(r.stderr, /Unknown option/);
});

test("parseArgs resolves key sources and precedence", () => {
  assert.deepEqual(parseArgs(["--api-key", "dbb_a"], { MEMELABS_API_KEY: "dbb_b" }).apiKey, "dbb_a");
  assert.equal(parseArgs([], { MEMELABS_API_KEY: "dbb_b", MEME_LABS_KEY: "dbb_c" }).apiKey, "dbb_b");
  assert.equal(parseArgs([], { MEME_LABS_KEY: "dbb_c" }).apiKey, "dbb_c");
  assert.equal(parseArgs(["--api-key=Bearer dbb_d"], {}).apiKey, "dbb_d");
  assert.equal(parseArgs([], {}).apiKey, undefined);
  assert.equal(parseArgs([], {}).endpoint, "https://www.memelabs.dev/api/mcp");
  assert.equal(parseArgs(["--url", "http://127.0.0.1:1/x"], {}).endpoint, "http://127.0.0.1:1/x");
  assert.equal(parseArgs(["--url", "not a url"], {}).kind, "error");
  assert.equal(parseArgs(["--api-key"], {}).kind, "error");
  assert.equal(parseArgs(["-h"], {}).kind, "help");
  assert.equal(parseArgs(["--version"], {}).kind, "version");
});

// ---------- Proxy forwarding ----------

const seen = [];
let server;
let base;

before(async () => {
  server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ method: req.method, url: req.url, headers: req.headers, body });
      if (req.method !== "POST") {
        res.writeHead(405).end();
        return;
      }
      const msg = JSON.parse(body);
      if (req.headers.authorization === "Bearer dbb_bad") {
        res.writeHead(401, { "content-type": "application/json" });
        res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32001, message: "Missing, invalid, or expired token or API key." } }));
        return;
      }
      if (msg.id === undefined) {
        res.writeHead(202).end();
        return;
      }
      if (msg.method === "initialize") {
        res.writeHead(200, { "content-type": "application/json", "mcp-session-id": "sess-abc" });
        res.end(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "mock-meme-labs", version: "0" } } }));
        return;
      }
      // Reply over SSE to exercise the streaming path.
      res.writeHead(200, { "content-type": "text/event-stream" });
      res.end(`event: message\ndata: ${JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { tools: [{ name: "search_templates" }], echo: msg.params ?? null } })}\n\n`);
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}/api/mcp`;
});

after(() => server.close());

const init = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } } });
const initialized = JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" });
const list = JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: { cursor: "abc" } });

test("forwards stdio requests to Streamable HTTP with the bearer key and returns JSON and SSE replies", async () => {
  seen.length = 0;
  // stdin is closed right after writing: replies must still be delivered.
  const r = await run(["--url", base], { env: { MEMELABS_API_KEY: "dbb_test" }, input: [init, initialized, list].join("\n") + "\n" });
  assert.equal(r.code, 0, r.stderr);
  const lines = r.stdout.trim().split("\n").map((l) => JSON.parse(l));
  const byId = Object.fromEntries(lines.map((m) => [m.id, m]));
  assert.equal(byId[1].result.serverInfo.name, "mock-meme-labs");
  assert.equal(byId[2].result.tools[0].name, "search_templates");
  assert.deepEqual(byId[2].result.echo, { cursor: "abc" });

  const posts = seen.filter((s) => s.method === "POST");
  assert.equal(posts.length, 3);
  for (const p of posts) {
    assert.equal(p.url, "/api/mcp");
    assert.equal(p.headers.authorization, "Bearer dbb_test");
    assert.match(p.headers.accept, /application\/json/);
    assert.match(p.headers.accept, /text\/event-stream/);
  }
  assert.deepEqual(JSON.parse(posts[0].body), JSON.parse(init));
  assert.deepEqual(JSON.parse(posts[2].body), JSON.parse(list));
  // After initialize, later requests carry the negotiated protocol version and session id.
  assert.equal(posts[2].headers["mcp-protocol-version"], "2025-06-18");
  assert.equal(posts[2].headers["mcp-session-id"], "sess-abc");
  assert.ok(!r.stderr.includes("dbb_test"), "key must never be logged");
});

test("--api-key flag is forwarded as the bearer token", async () => {
  seen.length = 0;
  const r = await run(["--url", base, "--api-key", "dbb_flag"], { input: init + "\n" });
  assert.equal(r.code, 0, r.stderr);
  assert.equal(seen.find((s) => s.method === "POST").headers.authorization, "Bearer dbb_flag");
});

test("MEME_LABS_KEY fallback works", async () => {
  seen.length = 0;
  const r = await run(["--url", base], { env: { MEME_LABS_KEY: "dbb_docs" }, input: init + "\n" });
  assert.equal(r.code, 0, r.stderr);
  assert.equal(seen.find((s) => s.method === "POST").headers.authorization, "Bearer dbb_docs");
});

test("rejected key returns a JSON-RPC error that explains the fix", async () => {
  const r = await run(["--url", base, "--api-key", "dbb_bad"], { input: init + "\n" });
  const reply = JSON.parse(r.stdout.trim().split("\n")[0]);
  assert.equal(reply.id, 1);
  assert.equal(reply.error.code, -32001);
  assert.match(reply.error.message, /rejected the API key/);
  assert.ok(reply.error.message.includes("https://www.memelabs.dev/mcp"));
});

test("unreachable endpoint returns a JSON-RPC error instead of hanging", async () => {
  const r = await run(["--url", "http://127.0.0.1:9/api/mcp"], { env: { MEMELABS_API_KEY: "dbb_x" }, input: init + "\n" });
  const reply = JSON.parse(r.stdout.trim().split("\n")[0]);
  assert.equal(reply.error.code, -32000);
});

// ---------- Build output and metadata ----------

test("build output is complete and the CLI is executable with a shebang", () => {
  for (const f of ["cli.js", "args.js", "proxy.js", "index.js", "cli.d.ts"]) assert.ok(existsSync(join(root, "dist", f)), `missing dist/${f}`);
  const cliSrc = readFileSync(cli, "utf8");
  assert.ok(cliSrc.startsWith("#!/usr/bin/env node"));
  if (process.platform !== "win32") assert.ok(statSync(cli).mode & 0o111, "cli not executable");
});

test("package metadata matches the publishing spec", () => {
  assert.equal(pkg.name, "memelabs-mcp");
  assert.equal(pkg.version, "1.0.0");
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.author, "Meme Labs Team <support@memelabs.dev>");
  assert.equal(pkg.homepage, "https://www.memelabs.dev/mcp");
  assert.equal(pkg.bin["memelabs-mcp"], "./dist/cli.js");
  for (const k of ["meme", "mcp", "meme-mcp", "model-context-protocol", "claude", "cursor", "chatgpt", "ai-memes", "meme-generator"]) {
    assert.ok(pkg.keywords.includes(k), `missing keyword ${k}`);
  }
  assert.match(readFileSync(join(root, "LICENSE"), "utf8"), /Copyright \(c\) 2026 Meme Labs/);
  assert.match(readFileSync(join(root, "README.md"), "utf8"), /^# Meme Labs MCP Server — The Full-Stack Meme & GIF MCP Server for AI Agents/);
  assert.deepEqual(JSON.parse(readFileSync(join(root, "glama.json"), "utf8")).maintainers, ["foundryequity"]);
  const sj = JSON.parse(readFileSync(join(root, "server.json"), "utf8"));
  assert.equal(sj.packages?.length, 1, "server.json declares the published npm stdio bridge");
  assert.equal(sj.packages[0].registryType, "npm");
  assert.equal(sj.packages[0].identifier, "memelabs-mcp");
  assert.equal(sj.packages[0].version, "1.0.0");
  assert.equal(sj.packages[0].transport?.type, "stdio");
  assert.equal(sj.remotes[0].url, "https://www.memelabs.dev/api/mcp");
  assert.equal(pkg.publishConfig?.access, "public");
  assert.ok(pkg.files.includes("dist"), "published files include dist");
});

test("public docs advertise the published npm package and keep remote MCP first", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  assert.match(readme, /\[!\[npm version\]\(https:\/\/img\.shields\.io\/npm\/v\/memelabs-mcp\.svg\)\]\(https:\/\/www\.npmjs\.com\/package\/memelabs-mcp\)/);
  assert.match(readme, /"args":\s*\["-y",\s*"memelabs-mcp"\]/);
  assert.doesNotMatch(readme, /not published on npm/);
  const remoteAt = readme.indexOf("## 10-Second Setup (Remote Streamable HTTP");
  const npxAt = readme.indexOf('"memelabs-mcp"');
  assert.ok(remoteAt >= 0 && npxAt > remoteAt, "remote Streamable HTTP setup stays ahead of the npx stdio option");
  assert.match(readme, /https:\/\/www\.memelabs\.dev\/api\/mcp/);
  for (const f of ["SKILL.md", "server.json", "src/args.ts"]) {
    const text = readFileSync(join(root, f), "utf8");
    assert.doesNotMatch(text, /npx\s+(-y\s+)?memelabs-mcp/, `${f} should not switch clients to npx memelabs-mcp`);
  }
});
