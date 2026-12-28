# Meme Labs MCP Server: The Full-Stack Meme & GIF MCP Server for AI Agents

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-dev.memelabs%2Fmcp-blue.svg)](https://registry.modelcontextprotocol.io/?q=memelabs)
[![Glama TDQS Grade A](https://glama.ai/mcp/servers/foundryequity/memelabs-mcp/badges/score.svg)](https://glama.ai/mcp/servers/foundryequity/memelabs-mcp)
[![npm version](https://img.shields.io/npm/v/memelabs-mcp.svg)](https://www.npmjs.com/package/memelabs-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-foundryequity-memelabs-mcp-5b3b8ad5/badge.svg)](https://www.tensorblock.co/mcp/servers/github-foundryequity-memelabs-mcp-5b3b8ad5)


**This repository and the `memelabs-mcp` npm package provide an MIT-licensed stdio bridge to the hosted `https://www.memelabs.dev/api/mcp` server.** Clients that support remote MCP can connect directly to that hosted Streamable HTTP endpoint, which is the recommended setup.

<p>
  <a href="https://www.memelabs.dev/mcp"><img src="https://www.memelabs.dev/brand/icon-512.png" alt="Meme Labs logo" height="150"></a>
  <a href="https://www.memelabs.dev/mcp"><img src="https://www.memelabs.dev/mcp/examples/egret-team-chat-vacation.png" alt="Meme of an egret: Opening the team chat after vacation. Reading only the newest message first." height="150"></a>
  <a href="https://www.memelabs.dev/mcp"><img src="https://www.memelabs.dev/mcp/examples/monkey-hot-spring-deploy.png" alt="Meme of a monkey in a hot spring: Day off, finally in the hot tub. Checking if the deploy went green." height="150"></a>
  <a href="https://www.memelabs.dev/mcp"><img src="https://www.memelabs.dev/mcp/examples/surprised-pikachu-phone-dies.png" alt="Surprised Pikachu meme: Skip charging the phone again. Ignore the low battery warning. Phone dies at the gate." height="150"></a>
</p>

```text
+------------------+     +--------------+     +-------------+     +-------------+
| search_templates | --> | get_template | --> | check_meme  | --> | render_meme |
+------------------+     +--------------+     +-------------+     +-------------+
 find a format            read box guidance    check captions      get meme or GIF
```

Give **Claude, Claude Code, Cursor, ChatGPT, Gemini CLI, Codex, VS Code, Windsurf, and n8n** production meme & animated GIF infrastructure via the live remote Streamable HTTP MCP server at `https://www.memelabs.dev/api/mcp`. No installation is required.

- **5,301 curated templates (2,960 stills + 2,341 animated GIFs)**: **53x more** than Imgflip's Free API (100) and **5.8x more** than Memebuilder.ai MCP (900+).
- **20 tools** (18 craft + `ai_image_edit` & `edit_gif`; the 18 craft tools are free and the 2 AI edit tools are opt-in Pro), rated **Glama TDQS Grade A (3.9/5.0)**.
- **Box-by-box AI guidance & QA:** `get_template` returns every text box's role, word limit, voice, and examples; `check_meme` validates fit before rendering.
- **Free forever plan ($0):** 10 MCP renders/day (vintage 250 still templates) + 5 free Muse Ember memes on web. **Pro Annual: $8.25/mo ($99/yr, 3-day free trial)** or **Pro Monthly: $19.95/mo** (400 MCP renders/day, full catalog of 5,301 curated templates (2,960 stills + 2,341 animated GIFs), no watermarks, AI editing).

## Why Meme Labs Beats Other Meme MCP Servers

| Feature | **Meme Labs MCP** | **Memebuilder.ai MCP** | **Supermeme.ai MCP** | **Imgflip Wrappers (`meme-mcp`)** | **Memeboat MCP** |
|---|---|---|---|---|---|
| **Curated Templates** | **5,301 curated templates (2,960 stills + 2,341 animated GIFs)** | 900+ (stills only) | Static library | 100 popular (Free `/get_memes`) | 30,000+ (no box word limits) |
| **Animated GIFs in MCP** | **2,341 GIFs + `edit_gif`** | 0 (PNGs only) | 0 | No GIF captioning on Free API | 0 |
| **MCP Tools** | **20 tools** (Glama Grade A) | 3 tools | 3 tools + 1 prompt | 1 tool (`generateMeme`) | 3 tools |
| **Box Roles & Word Limits** | **All 5,301 templates** | No | Positions only | None (`box_count` only) | Caption count only |
| **Pre-Render Caption QA** | **Yes (`check_meme`)** | No | No | No | No |
| **Iterative Editing & AI Edit** | **`edit_meme` + `ai_image_edit` + `edit_gif`** | No | No | No | Basic font/color |
| **Free MCP Tier** | **Yes ($0 forever, 10 renders/day)** | Yes (rate-limited) | **No (paid plans only)** | Requires Imgflip password | Yes (IP-limited) |
| **Paid Annual MCP Value** | **$8.25/mo ($99/yr, 3-day trial · ~12,000/mo)** | $9.99/mo (500/mo) | $6.49/mo (100/mo) · $19.99/mo (2,000/mo) | $11.95/mo Pro Annual; $9.99/mo + fees Premium API | N/A |

## 10-Second Setup (Remote Streamable HTTP, Recommended)

**Endpoint:** `https://www.memelabs.dev/api/mcp` (OAuth 2.1 or API key)

- **Claude Code:** `claude mcp add --transport http memelabs https://www.memelabs.dev/api/mcp`
- **Gemini CLI:** `gemini mcp add --transport http memelabs https://www.memelabs.dev/api/mcp`
- **Claude Desktop / ChatGPT:** Settings → Connectors → Add custom connector → `https://www.memelabs.dev/api/mcp`
- **Cursor / Windsurf / VS Code (`mcp.json`):**

```json
{
  "mcpServers": {
    "memelabs": {
      "url": "https://www.memelabs.dev/api/mcp"
    }
  }
}
```

> **Client-specific remote config:** The JSON above works for Cursor. VS Code uses a `servers` key in `.vscode/mcp.json`, with `"type": "http"` and the same `url`. Windsurf remote servers use `serverUrl` instead of `url` in `~/.codeium/windsurf/mcp_config.json`.

- **Codex:** Add `[mcp_servers.meme-labs]` with `url = "https://www.memelabs.dev/api/mcp"` to `~/.codex/config.toml`, then run `codex mcp login meme-labs`.
- **n8n:** In an **MCP Client Tool** node, choose HTTP Streamable and set the URL to `https://www.memelabs.dev/api/mcp`.

## About Meme Labs MCP

Connect your MCP client directly to the hosted **Meme Labs MCP server** at `https://www.memelabs.dev/api/mcp` and sign in with OAuth, or use an API key. Your assistant writes the captions. Meme Labs finds the format, tells the model what each text box is for and how many words fit, checks the draft, and renders the finished meme or GIF.

Every rendered meme is saved to the user's Meme Labs library, with private download links and platform export sizes. The opt-in premium `ai_image_edit` tool always asks for confirmation first.

- **Meme MCP page:** https://www.memelabs.dev/mcp
- **Setup guide:** https://www.memelabs.dev/docs/mcp
- **API keys:** https://www.memelabs.dev/mcp-server
- **Compare:** [Meme MCP servers compared](https://www.memelabs.dev/compare/meme-mcp-servers)
- **Support:** support@memelabs.dev

## Quick start

The easiest way to connect is the hosted remote endpoint, `https://www.memelabs.dev/api/mcp`. Clients that support remote MCP connect to it directly and sign in with OAuth, so there is nothing to install and no key to copy.

Clients that can only launch local (stdio) servers can run `npx -y memelabs-mcp`, the MIT-licensed bridge published on npm as [`memelabs-mcp`](https://www.npmjs.com/package/memelabs-mcp). It forwards MCP messages to the hosted server and authenticates with your Meme Labs API key in `MEMELABS_API_KEY`.

1. If your client needs an API key (required for the stdio bridge), create a free Meme Labs account and a key at https://www.memelabs.dev/mcp-server. Keys start with `dbb_` and are shown once.
2. Add the server to your MCP client with one of the configs below.
3. Ask your assistant: *"Make a meme with Meme Labs about my phone dying at 20% in the cold."*

Requirements: Node.js 18 or newer, only if you use `npx -y memelabs-mcp` or run this repo's bridge locally.

## Client configs

### Claude Code

```bash
claude mcp add --transport http meme-labs https://www.memelabs.dev/api/mcp
```

Then start Claude Code, type `/mcp`, pick **meme-labs** and choose **Authenticate**. To use an API key instead:

```bash
claude mcp add --transport http meme-labs https://www.memelabs.dev/api/mcp --header "Authorization: Bearer dbb_your_key_here"
```

### Claude Desktop

If your Claude Desktop supports custom connectors, open Settings, then Connectors, choose **Add custom connector**, paste `https://www.memelabs.dev/api/mcp`, and sign in to Meme Labs.

Otherwise edit `claude_desktop_config.json` (Settings, then Developer, then Edit Config), replace `dbb_your_key_here` with your API key from https://www.memelabs.dev/mcp-server, and restart Claude Desktop. This runs `npx -y memelabs-mcp`, which requires an API key. To sign in with OAuth, use the custom connector above.

```json
{
  "mcpServers": {
    "meme-labs": {
      "command": "npx",
      "args": ["-y", "memelabs-mcp"],
      "env": { "MEMELABS_API_KEY": "dbb_your_key_here" }
    }
  }
}
```

### Cursor

Save as `.cursor/mcp.json` in a project, or `~/.cursor/mcp.json` for every project, then sign in when Cursor asks:

```json
{
  "mcpServers": {
    "meme-labs": { "url": "https://www.memelabs.dev/api/mcp" }
  }
}
```

### Cursor plugin

This repository is also the Meme Labs plugin for the Cursor Marketplace. The plugin manifest is `.cursor-plugin/plugin.json`, `mcp.json` points Cursor at the hosted Meme Labs MCP server (`https://www.memelabs.dev/api/mcp`), and `skills/meme-labs/SKILL.md` holds the meme workflow. Installing the plugin connects Cursor to Meme Labs; sign in with your Meme Labs account when Cursor asks. A free account works with a daily render allowance.

### ChatGPT

ChatGPT connects to remote MCP servers:

1. Open Settings, then Apps & Connectors, then Advanced settings, and turn on Developer mode.
2. Go back to Apps & Connectors (or Connectors) and choose Create.
3. Name it **Meme Labs**, paste `https://www.memelabs.dev/api/mcp`, and set Authentication to **OAuth**.
4. Choose Create, log in to Meme Labs and press Allow.

Custom connectors depend on your ChatGPT plan.

### Codex

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.meme-labs]
url = "https://www.memelabs.dev/api/mcp"
```

Then run `codex mcp login meme-labs`.

### VS Code

Add to `.vscode/mcp.json` (or run **MCP: Add Server** from the Command Palette and choose HTTP), then sign in when VS Code asks:

```json
{
  "servers": {
    "meme-labs": {
      "type": "http",
      "url": "https://www.memelabs.dev/api/mcp"
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`, then press Refresh:

```json
{
  "mcpServers": {
    "meme-labs": {
      "serverUrl": "https://www.memelabs.dev/api/mcp"
    }
  }
}
```

If your Windsurf version does not accept `serverUrl`, use the `npx -y memelabs-mcp` config shown under Claude Desktop.

### n8n

In an **MCP Client Tool** node, choose the HTTP transport (HTTP Streamable), set the URL to `https://www.memelabs.dev/api/mcp`, and use Bearer Auth with your Meme Labs API key, or Header Auth with name `Authorization` and value `Bearer dbb_your_key_here`.

### Any other MCP client

Remote (preferred):

```json
{
  "mcpServers": {
    "meme-labs": {
      "url": "https://www.memelabs.dev/api/mcp",
      "headers": { "Authorization": "Bearer dbb_your_key_here" }
    }
  }
}
```

Stdio-only clients, through `npx -y memelabs-mcp`:

```json
{
  "mcpServers": {
    "meme-labs": {
      "command": "npx",
      "args": ["-y", "memelabs-mcp"],
      "env": { "MEMELABS_API_KEY": "dbb_your_key_here" }
    }
  }
}
```

Endpoint: `https://www.memelabs.dev/api/mcp` · Transport: Streamable HTTP · Auth: OAuth 2.1 or `Authorization: Bearer <dbb_ key>`.

## Using this repo's bridge instead

This repository holds a small MIT-licensed stdio bridge that forwards MCP messages to the hosted `https://www.memelabs.dev/api/mcp` server with your API key. The remote Streamable HTTP endpoint above stays the recommended setup. For stdio-only clients, the bridge is published on npm as [`memelabs-mcp`](https://www.npmjs.com/package/memelabs-mcp):

```json
{
  "mcpServers": {
    "meme-labs": {
      "command": "npx",
      "args": ["-y", "memelabs-mcp"],
      "env": { "MEMELABS_API_KEY": "dbb_your_key_here" }
    }
  }
}
```

To run it from a local checkout instead:

```bash
git clone https://github.com/foundryequity/memelabs-mcp.git
cd memelabs-mcp
npm install
npm run build
```

Then point a stdio client at the built file:

```json
{
  "mcpServers": {
    "meme-labs": {
      "command": "node",
      "args": ["/absolute/path/to/memelabs-mcp/dist/cli.js"],
      "env": { "MEMELABS_API_KEY": "dbb_your_key_here" }
    }
  }
}
```

The key is read from `MEMELABS_API_KEY`. `MEME_LABS_KEY`, the variable used in the Meme Labs docs, also works. You can also pass `--api-key <key>`, but an environment variable is safer because command lines can end up in shell history or process lists.

## Command-line options

```
memelabs-mcp [options]

  --api-key <key>   Meme Labs API key (starts with dbb_). Prefer MEMELABS_API_KEY.
  --url <url>       Override the remote endpoint (default: https://www.memelabs.dev/api/mcp).
  --debug           Log forwarding details to stderr (never logs the key).
  -h, --help        Show help.
  -v, --version     Show the version.
```

If no key is configured, the bridge exits with a message that points to https://www.memelabs.dev/mcp. If the server rejects the key, each request gets a JSON-RPC error that explains how to fix it.

## Tools

The bridge passes through every tool the hosted server lists. The hosted server lists 20 tools (18 craft + `ai_image_edit` & `edit_gif`). The 18 craft tools are free; `ai_image_edit` and `edit_gif` are opt-in premium tools.

| Tool | What it does | Cost |
|---|---|---|
| `search_templates` | Find meme formats by what the meme is about. | Free |
| `lookup_template` | Find a format by name or nickname, even misspelled. | Free |
| `browse_templates` | Browse by category, structure, people, origin, object, era, box count or media. | Free |
| `similar_templates` | Find formats that work like one you already have. | Free |
| `get_template` | Read each box's job, word limits and example captions. | Free |
| `trending_templates` | See up to 10 formats that are popular now. | Free |
| `list_styles` | List text styles, fonts, stickers, export sizes and categories. | Free |
| `upload_template` | Make a private template from the user's own image. | Free |
| `delete_template` | Delete a template the user uploaded. | Free |
| `check_meme` | Check captions against the format before rendering. | Free |
| `render_meme` | Draw captions onto a template (up to 5 memes per call). | Free, daily render cap |
| `edit_meme` | Change text, layout, stickers or template on a meme. | Free previews |
| `list_memes` | Browse, search or open memes in the user's library. | Free |
| `save_meme` | Add a title or tags, or favorite a meme. | Free |
| `share_meme` | Get private download links, export sizes and alt text. | Free |
| `get_referral_link` | Get the user's Creator Program link. | Free |
| `account` | Check plan, usage, limits, scopes and budgets. | Free |
| `how_to_use` | Read the guide, workflows, limits and error codes. | Free |
| `ai_image_edit` | Change the picture itself with an image model (opt-in, asks for confirmation). | Premium (Pro) |
| `edit_gif` | Edit an animated GIF meme by prompt with AI video editing; crisp captions re-drawn on top | Premium (Pro) |

Full reference: https://www.memelabs.dev/docs/mcp

## How a meme gets made

1. `search_templates` with what the meme is about. Pick one format.
2. `get_template` for that format and read each box's job, word limits and examples.
3. Write one caption per box. `check_meme` is optional.
4. `render_meme` returns a link and a small preview.

## Plans

- **Free ($0 forever):** 10 MCP renders/day on 250 vintage stills, with watermarked memes, plus 5 free Muse Ember memes on web.
- **Pro Monthly ($19.95/mo):** 400 MCP renders/day, no watermarks, the full catalog of 5,301 curated templates (2,960 stills + 2,341 animated GIFs), AI image and GIF editing (`ai_image_edit` and `edit_gif`), custom template uploads, full MCP capabilities, and $30/mo in AI usage.
- **Pro Annual ($99/yr = $8.25/mo):** Everything in Pro Monthly, including 400 MCP renders/day, the full catalog of 5,301 curated templates (2,960 stills + 2,341 animated GIFs), and no watermarks, with $200/yr in AI usage and a 3-day free trial (card on file; $99 is charged on day 4 unless canceled).
- **Extra Usage (pay-as-you-go):** Pro members can add pay-as-you-go usage from account billing after signing up.

Want to see it first? Make a meme free at https://www.memelabs.dev/try. Full details: https://www.memelabs.dev/pricing

## Development

```bash
npm install
npm run build
npm test
npm pack --dry-run
```

## Privacy and security

- The bridge only forwards MCP messages between your client and `https://www.memelabs.dev/api/mcp`.
- Your API key is sent only as an `Authorization: Bearer` header to that endpoint and is never logged.
- Keep keys in environment variables or your client's secure settings, never in prompts, screenshots or shared repositories.

## Links

- Meme MCP: https://www.memelabs.dev/mcp
- MCP setup guide: https://www.memelabs.dev/docs/mcp
- Meme MCP for Claude: https://www.memelabs.dev/use-cases/meme-mcp-for-claude
- Meme MCP for Cursor: https://www.memelabs.dev/use-cases/meme-mcp-for-cursor
- Meme MCP servers compared: https://www.memelabs.dev/compare/meme-mcp-servers

## License

[MIT](./LICENSE) © 2026 Meme Labs. Maintained by the Meme Labs Team (support@memelabs.dev).
