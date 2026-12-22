/**
 * Command-line parsing for the Meme Labs MCP stdio bridge.
 */

export const DEFAULT_ENDPOINT = "https://www.memelabs.dev/api/mcp";
export const DOCS_URL = "https://www.memelabs.dev/mcp";
export const SETUP_URL = "https://www.memelabs.dev/docs/mcp";
export const KEYS_URL = "https://www.memelabs.dev/mcp-server";

/** Environment variables read for the API key, in priority order. */
export const KEY_ENV_VARS = ["MEMELABS_API_KEY", "MEME_LABS_KEY", "MEMELABS_KEY"] as const;

export type ParsedArgs =
  | { kind: "help" }
  | { kind: "version" }
  | { kind: "run"; apiKey?: string; endpoint: string; debug: boolean; keySource: string }
  | { kind: "error"; message: string };

export function parseArgs(argv: string[], env: Record<string, string | undefined>): ParsedArgs {
  let flagKey: string | undefined;
  let endpoint: string | undefined;
  let debug = env.MEMELABS_MCP_DEBUG === "1";

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--help" || arg === "-h") return { kind: "help" };
    if (arg === "--version" || arg === "-v" || arg === "-V") return { kind: "version" };
    if (arg === "--debug") {
      debug = true;
      continue;
    }
    if (arg === "--api-key" || arg === "--key") {
      const value = argv[++i];
      if (value === undefined || value.startsWith("-")) {
        return { kind: "error", message: `${arg} needs a value, for example ${arg} dbb_...` };
      }
      flagKey = value;
      continue;
    }
    if (arg.startsWith("--api-key=") || arg.startsWith("--key=")) {
      flagKey = arg.slice(arg.indexOf("=") + 1);
      continue;
    }
    if (arg === "--url" || arg === "--endpoint") {
      const value = argv[++i];
      if (!value) return { kind: "error", message: `${arg} needs a URL` };
      endpoint = value;
      continue;
    }
    if (arg.startsWith("--url=")) {
      endpoint = arg.slice("--url=".length);
      continue;
    }
    return { kind: "error", message: `Unknown option: ${arg}` };
  }

  let apiKey: string | undefined;
  let keySource = "none";
  if (flagKey && flagKey.trim()) {
    apiKey = flagKey.trim();
    keySource = "--api-key";
  } else {
    for (const name of KEY_ENV_VARS) {
      const v = env[name];
      if (v && v.trim()) {
        apiKey = v.trim();
        keySource = name;
        break;
      }
    }
  }
  if (apiKey && /^bearer\s+/i.test(apiKey)) apiKey = apiKey.replace(/^bearer\s+/i, "").trim();

  const url = endpoint ?? env.MEMELABS_MCP_URL ?? DEFAULT_ENDPOINT;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("bad protocol");
  } catch {
    return { kind: "error", message: `Invalid endpoint URL: ${url}` };
  }

  return { kind: "run", apiKey, endpoint: url, debug, keySource };
}

export function helpText(version: string): string {
  return `memelabs-mcp ${version}
Meme MCP Server by Meme Labs: a stdio bridge to the hosted Meme Labs MCP server.

Usage:
  node dist/cli.js [options]
  memelabs-mcp [options]

The bridge speaks MCP over stdio to your client and forwards every message to
${DEFAULT_ENDPOINT} (Streamable HTTP), sending your API key as
"Authorization: Bearer <key>".

Options:
  --api-key <key>   Meme Labs API key (starts with dbb_). Prefer the environment variable.
  --url <url>       Override the remote endpoint (default: ${DEFAULT_ENDPOINT}).
  --debug           Log forwarding details to stderr (never logs the key).
  -h, --help        Show this help.
  -v, --version     Show the version.

Environment:
  MEMELABS_API_KEY  Meme Labs API key. MEME_LABS_KEY (used in the Meme Labs docs) also works.
  MEMELABS_MCP_URL  Override the remote endpoint.

Get an API key: ${KEYS_URL}
Setup guides:   ${SETUP_URL}
Meme MCP:       ${DOCS_URL}
Support:        support@memelabs.dev
`;
}

export function missingKeyMessage(): string {
  return [
    "memelabs-mcp: no Meme Labs API key configured.",
    "",
    "Set MEMELABS_API_KEY (or MEME_LABS_KEY) in your MCP client config, or pass --api-key.",
    `Create a free API key at ${KEYS_URL} (keys start with dbb_).`,
    `Setup guides for Claude, Cursor, ChatGPT and more: ${DOCS_URL}`,
    "",
    "If your client supports remote MCP with OAuth sign-in (Claude, ChatGPT, Cursor, VS Code),",
    `you can skip this package and add ${DEFAULT_ENDPOINT} directly.`,
    "",
  ].join("\n");
}
