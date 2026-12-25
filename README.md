# Meme MCP Server — Meme Labs

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-dev.memelabs%2Fmcp-blue.svg)](https://registry.modelcontextprotocol.io/?q=memelabs)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![foundryequity/memelabs-mcp MCP server](https://glama.ai/mcp/servers/foundryequity/memelabs-mcp/badges/score.svg)](https://glama.ai/mcp/servers/foundryequity/memelabs-mcp)

**Meme MCP Server** by [Meme Labs](https://www.memelabs.dev/mcp): make memes from Claude, Claude Code, Claude Desktop, Cursor, ChatGPT, Codex, VS Code, Windsurf, n8n, or any MCP client.

This package is a small, open-source **stdio to Streamable HTTP bridge**. It lets MCP clients that launch local servers talk to the hosted **Meme Labs MCP server** at `https://www.memelabs.dev/api/mcp`. Your assistant writes the captions. Meme Labs finds the format, tells the model what each text box is for and how many words fit, checks the draft, and renders the finished meme or GIF.

- **Meme MCP page:** https://www.memelabs.dev/mcp
- **Setup guide:** https://www.memelabs.dev/docs/mcp
- **Remote MCP endpoint:** `https://www.memelabs.dev/api/mcp`
- **API keys:** https://www.memelabs.dev/mcp-server
- **Support:** support@memelabs.dev

## Why this Meme MCP server

- **Large template catalog.** 5,300+ meme templates (5,301 templates: 2,960 images and 2,341 GIFs), each with box roles and word limits. Pro plans include the full catalog with GIFs and custom template uploads.
- **Box-level caption guidance.** `get_template` returns each text box's job, word limits and example captions, so the model writes captions that fit the format instead of guessing.
- **Caption check before rendering.** `check_meme` checks fit, word limits and repeated printed text before a render is spent.
- **GIFs.** Animated GIF templates are supported on plans that include the full catalog.
- **Editing.** `edit_meme` changes text, layout and stickers for free. The opt-in premium `ai_image_edit` tool changes the picture itself with an image model and always asks for confirmation first.
- **Library.** Every rendered meme is saved to the user's Meme Labs library, with private download links and platform export sizes.
- **Two ways to connect.** OAuth sign-in for clients that support remote MCP, or an API key sent as a bearer token (this package).

See the side-by-side overview at [Meme MCP servers compared](https://www.memelabs.dev/compare/meme-mcp-servers).

## Quick start

The easiest way to connect is the hosted remote endpoint, `https://www.memelabs.dev/api/mcp`. Clients that support remote MCP connect to it directly and sign in with OAuth, so there is nothing to install and no key to copy.

Clients that can only launch local (stdio) servers can use [`mcp-remote`](https://www.npmjs.com/package/mcp-remote), a small published bridge from stdio to remote MCP servers. It signs in with OAuth in your browser, or sends a Meme Labs API key as a bearer token.

1. If your client needs an API key, create a free Meme Labs account and a key at https://www.memelabs.dev/mcp-server. Keys start with `dbb_` and are shown once.
2. Add the server to your MCP client with one of the configs below.
3. Ask your assistant: *"Make a meme with Meme Labs about my phone dying at 20% in the cold."*

Requirements: Node.js 18 or newer, only if you use `mcp-remote` or run this repo's bridge locally.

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

Otherwise edit `claude_desktop_config.json` (Settings, then Developer, then Edit Config), then restart Claude Desktop. This uses `mcp-remote` with OAuth sign-in in your browser:

```json
{
  "mcpServers": {
    "meme-labs": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://www.memelabs.dev/api/mcp"]
    }
  }
}
```

To use an API key instead of signing in:

```json
{
  "mcpServers": {
    "meme-labs": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://www.memelabs.dev/api/mcp", "--header", "Authorization: Bearer ${MEME_LABS_KEY}"],
      "env": { "MEME_LABS_KEY": "dbb_your_key_here" }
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

If your Windsurf version does not accept `serverUrl`, use the `mcp-remote` config shown under Claude Desktop.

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

Stdio-only clients, through `mcp-remote`:

```json
{
  "mcpServers": {
    "meme-labs": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://www.memelabs.dev/api/mcp", "--header", "Authorization: Bearer ${MEME_LABS_KEY}"],
      "env": { "MEME_LABS_KEY": "dbb_your_key_here" }
    }
  }
}
```

Endpoint: `https://www.memelabs.dev/api/mcp` · Transport: Streamable HTTP · Auth: OAuth 2.1 or `Authorization: Bearer <dbb_ key>`.

## Using this repo's bridge instead

This repository holds a small MIT stdio bridge that forwards MCP messages to the hosted endpoint with your API key. It is not published on npm. To run it from a local checkout:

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

The bridge passes through every tool the hosted server lists. The hosted server lists 18 free craft tools, plus 1 opt-in premium tool.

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

Full reference: https://www.memelabs.dev/docs/mcp

## How a meme gets made

1. `search_templates` with what the meme is about. Pick one format.
2. `get_template` for that format and read each box's job, word limits and examples.
3. Write one caption per box. `check_meme` is optional.
4. `render_meme` returns a link and a small preview.

## Plans

- **Free ($0):** Free MCP access with watermarked memes on the vintage 250 still-image templates, plus 5 free memes using Muse Ember.
- **Pro Monthly ($19.95/mo):** No watermarks, the full catalog of 5,300+ templates and 2,300+ animated GIFs, AI image editing (`ai_image_edit`), custom template uploads, full MCP capabilities, and $30/mo in AI usage.
- **Pro Annual ($99/yr):** Everything in Pro Monthly, with $200/yr in AI usage and a 3-day free trial (card on file; $99 is charged on day 4 unless canceled).
- **Extra usage:** Pro members can add pay-as-you-go usage from account billing after signing up.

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
