#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { parseArgs, helpText, missingKeyMessage } from "./args.js";
import { MemeLabsStdioProxy } from "./proxy.js";

export function readVersion(): string {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8")) as { version?: string };
    return pkg.version ?? "0.0.0";
  } catch {
    return "0.0.0";
  }
}

export async function main(argv = process.argv.slice(2), env = process.env): Promise<number> {
  const version = readVersion();
  const parsed = parseArgs(argv, env);

  if (parsed.kind === "help") {
    process.stdout.write(helpText(version));
    return 0;
  }
  if (parsed.kind === "version") {
    process.stdout.write(`${version}\n`);
    return 0;
  }
  if (parsed.kind === "error") {
    process.stderr.write(`memelabs-mcp: ${parsed.message}\n\nRun memelabs-mcp --help for usage.\n`);
    return 2;
  }
  if (!parsed.apiKey) {
    process.stderr.write(missingKeyMessage());
    return 1;
  }

  const proxy = new MemeLabsStdioProxy({
    endpoint: parsed.endpoint,
    apiKey: parsed.apiKey,
    version,
    debug: parsed.debug,
  });

  const shutdown = () => {
    void proxy.close().finally(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  // When the client closes stdin, the stdio transport closes and the proxy drains
  // in-flight requests before resolving waitUntilClosed(); exiting here would cut replies off.

  try {
    await proxy.start();
  } catch (err) {
    process.stderr.write(`memelabs-mcp: failed to start: ${(err as Error).message}\n`);
    return 1;
  }
  if (parsed.debug) process.stderr.write(`[memelabs-mcp] bridging stdio to ${parsed.endpoint} (key from ${parsed.keySource})\n`);
  await proxy.waitUntilClosed();
  return 0;
}

const invokedDirectly = (() => {
  try {
    const entry = process.argv[1];
    if (!entry) return false;
    return fileURLToPath(import.meta.url) === entry || entry.endsWith("memelabs-mcp") || entry.endsWith("cli.js");
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  main().then(
    (code) => {
      if (code !== 0) process.exit(code);
    },
    (err) => {
      process.stderr.write(`memelabs-mcp: ${(err as Error).message}\n`);
      process.exit(1);
    },
  );
}
