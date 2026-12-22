/**
 * Bidirectional MCP proxy: stdio (client side) <-> Streamable HTTP (Meme Labs).
 * Built on the official @modelcontextprotocol/sdk transports.
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import type { JSONRPCMessage } from "@modelcontextprotocol/sdk/types.js";
import type { Readable, Writable } from "node:stream";
import { DOCS_URL } from "./args.js";

export interface ProxyOptions {
  endpoint: string;
  apiKey: string;
  version: string;
  debug?: boolean;
  stdin?: Readable;
  stdout?: Writable;
  stderr?: Writable;
  fetch?: typeof fetch;
}

type JsonRpcRequestLike = { jsonrpc?: string; id?: string | number; method?: string };

function isRequest(m: unknown): m is JsonRpcRequestLike & { id: string | number; method: string } {
  return !!m && typeof m === "object" && "method" in m && "id" in m && (m as JsonRpcRequestLike).id !== undefined;
}

export function describeHttpError(err: unknown): { code: number; message: string; httpStatus?: number } {
  const anyErr = err as { message?: string; name?: string };
  const msg = anyErr?.message ?? String(err);
  // The SDK reports failures as "Error POSTing to endpoint: <body>". The live server's 401 body is a
  // JSON-RPC error with code -32001, and rate limits answer 429.
  const unauthorized =
    anyErr?.name === "UnauthorizedError" ||
    /\b401\b/.test(msg) ||
    /-32001/.test(msg) ||
    /invalid, or expired token or API key/i.test(msg) ||
    /unauthorized/i.test(msg);
  if (unauthorized) {
    return {
      code: -32001,
      httpStatus: 401,
      message: `Meme Labs rejected the API key (missing, invalid, expired or revoked). Check MEMELABS_API_KEY, or create a new key at https://www.memelabs.dev/mcp-server. Setup: ${DOCS_URL}`,
    };
  }
  if (/\b403\b/.test(msg) || /insufficient_scope/.test(msg)) {
    return { code: -32003, httpStatus: 403, message: `Meme Labs refused this request (HTTP 403). The key may lack the required scope. See ${DOCS_URL}` };
  }
  if (/\b429\b/.test(msg) || /rate_limited/.test(msg)) {
    return { code: -32029, httpStatus: 429, message: "Meme Labs rate limit reached (HTTP 429). Wait for retry_after and try again." };
  }
  const status = /Error POSTing to endpoint:\s*(\d{3})\b/.exec(msg);
  if (status) {
    return { code: -32000, httpStatus: Number(status[1]), message: `Meme Labs MCP endpoint returned HTTP ${status[1]}. See ${DOCS_URL}` };
  }
  return { code: -32000, message: `Could not reach the Meme Labs MCP endpoint: ${msg}. See ${DOCS_URL}` };
}

export class MemeLabsStdioProxy {
  readonly stdio: Transport;
  readonly http: StreamableHTTPClientTransport;
  private readonly stderr: Writable;
  private readonly debug: boolean;
  private closed = false;
  private closeWaiters: Array<() => void> = [];
  private inFlight = new Set<Promise<unknown>>();
  private stdioEnded = false;
  /** Serializes forwarding so requests reach the remote in the order the client sent them. */
  private chain: Promise<void> = Promise.resolve();

  constructor(private readonly opts: ProxyOptions) {
    this.stderr = opts.stderr ?? process.stderr;
    this.debug = !!opts.debug;
    this.stdio = new StdioServerTransport(opts.stdin, opts.stdout);
    const baseFetch = opts.fetch ?? fetch;
    const ua = `memelabs-mcp/${opts.version}`;
    this.http = new StreamableHTTPClientTransport(new URL(opts.endpoint), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${opts.apiKey}`,
          "User-Agent": ua,
        },
      },
      fetch: baseFetch as never,
    });
  }

  private log(msg: string) {
    if (this.debug) this.stderr.write(`[memelabs-mcp] ${msg}\n`);
  }

  async start(): Promise<void> {
    this.stdio.onmessage = (message) => {
      const p = this.chain.then(() => this.forwardToRemote(message)).finally(() => this.inFlight.delete(p));
      this.chain = p.then(() => undefined, () => undefined);
      this.inFlight.add(p);
    };
    this.http.onmessage = (message) => {
      this.trackProtocolVersion(message);
      this.log(`remote -> client`);
      this.stdio.send(message).catch((err) => this.log(`stdio send failed: ${(err as Error).message}`));
    };
    this.stdio.onerror = (err) => this.log(`stdio error: ${err.message}`);
    this.http.onerror = (err) => this.log(`remote error: ${err.message}`);
    this.stdio.onclose = () => {
      this.stdioEnded = true;
      void this.drainAndClose();
    };
    this.http.onclose = () => {
      void this.close();
    };
    await this.http.start();
    await this.stdio.start();
  }

  private trackProtocolVersion(message: JSONRPCMessage) {
    const m = message as { result?: { protocolVersion?: unknown } };
    if (m && typeof m === "object" && m.result && typeof m.result.protocolVersion === "string") {
      this.http.setProtocolVersion(m.result.protocolVersion);
    }
  }

  private async forwardToRemote(message: JSONRPCMessage) {
    this.log(`client -> remote`);
    try {
      await this.http.send(message);
    } catch (err) {
      const info = describeHttpError(err);
      this.stderr.write(`[memelabs-mcp] ${info.message}\n`);
      const items = Array.isArray(message) ? message : [message];
      for (const item of items) {
        if (isRequest(item)) {
          const reply = { jsonrpc: "2.0" as const, id: item.id, error: { code: info.code, message: info.message } };
          await this.stdio.send(reply as JSONRPCMessage).catch(() => undefined);
        }
      }
    }
  }

  /** Stdin closed: let requests already sent finish (and reach stdout) before shutting down. */
  private async drainAndClose(): Promise<void> {
    const deadline = Date.now() + 30_000;
    while (this.inFlight.size > 0 && Date.now() < deadline) {
      await Promise.race([...this.inFlight, new Promise((r) => setTimeout(r, 250))]);
    }
    // Give stdout a tick to flush the last reply.
    await new Promise((r) => setTimeout(r, 20));
    await this.close();
  }

  async close(): Promise<void> {
    if (this.closed) return;
    this.closed = true;
    try {
      if (this.http.sessionId) await this.http.terminateSession().catch(() => undefined);
    } finally {
      await this.http.close().catch(() => undefined);
      await this.stdio.close().catch(() => undefined);
      for (const w of this.closeWaiters) w();
      this.closeWaiters = [];
    }
  }

  waitUntilClosed(): Promise<void> {
    if (this.closed) return Promise.resolve();
    return new Promise((resolve) => this.closeWaiters.push(resolve));
  }
}
