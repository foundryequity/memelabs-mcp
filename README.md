# Meme Labs MCP Server

**Ask your AI assistant for a meme, and it finds the template, writes the caption and gives you the finished image or GIF.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-dev.memelabs%2Fmcp-blue.svg)](https://registry.modelcontextprotocol.io/?q=memelabs)
[![Glama score](https://glama.ai/mcp/servers/foundryequity/memelabs-mcp/badges/score.svg)](https://glama.ai/mcp/servers/foundryequity/memelabs-mcp)
[![npm version](https://img.shields.io/npm/v/memelabs-mcp.svg)](https://www.npmjs.com/package/memelabs-mcp)

<!-- PLACEHOLDER: add a short demo GIF here once one has been recorded and approved. None exists yet. -->

<p>
  <a href="https://www.memelabs.dev/mcp"><img src="https://www.memelabs.dev/mcp/examples/egret-team-chat-vacation.png" alt="Meme of an egret: Opening the team chat after vacation. Reading only the newest message first." height="150"></a>
  <a href="https://www.memelabs.dev/mcp"><img src="https://www.memelabs.dev/mcp/examples/monkey-hot-spring-deploy.png" alt="Meme of a monkey in a hot spring: Day off, finally in the hot tub. Checking if the deploy went green." height="150"></a>
  <a href="https://www.memelabs.dev/mcp"><img src="https://www.memelabs.dev/mcp/examples/surprised-pikachu-phone-dies.png" alt="Surprised Pikachu meme: Skip charging the phone again. Ignore the low battery warning. Phone dies at the gate." height="150"></a>
</p>

Works with Claude, Claude Code, Cursor, ChatGPT, Gemini CLI, Codex, VS Code, Windsurf and n8n.

**Endpoint:** `https://www.memelabs.dev/api/mcp` (Streamable HTTP, OAuth 2.1 or an API key)

Most clients connect straight to that endpoint, with nothing to install. This repository holds the MIT-licensed stdio bridge, `memelabs-mcp`, for clients that can only run local servers. The rendering engine and template catalog are hosted and are not part of this repo.

Want to see it first? Make a meme with no signup at https://www.memelabs.dev/try.

## Quick start

1. Add the endpoint to your client using [the steps below](#set-up-your-client).
2. Sign in to Meme Labs when your client asks. On the Free plan, confirm your email to turn on MCP renders.
3. Ask your assistant: *"Make a meme with Meme Labs about my phone dying at 20% in the cold."*

In Claude Code:

```bash
claude mcp add --transport http meme-labs https://www.memelabs.dev/api/mcp
```

## How a meme gets made

1. `search_templates` finds formats that suit the topic.
2. `get_template` tells the assistant what each text box is for, its voice and its word limit.
3. The assistant writes the captions. `check_meme` can check them first. It's optional, but recommended.
4. `render_meme` returns the finished meme or GIF.

Rendered memes are saved to your Meme Labs library.

## Plans

| | Free | Pro |
|---|---|---|
| Price | $0 | $19.95/mo, or $99/yr ($8.25/mo) |
| MCP renders | 10 a day, after you confirm your email | 400 a day |
| Templates over MCP | 250 vintage stills | All 5,301: 2,960 stills and 2,341 animated GIFs |
| Watermark | Yes | No |
| Custom template uploads | No | Yes |
| AI image and GIF editing | No | Yes, opt-in |
| Web chat | 5 free memes | Includes $30/mo of AI usage (monthly plan) or $200/yr (annual plan) |

Pro Annual starts with a 3-day free trial. It needs a card on file, and $99 is charged on day 4 unless you cancel. Pro members can add pay-as-you-go usage from account billing. Details: https://www.memelabs.dev/pricing

## Set up your client

### Claude Code

```bash
claude mcp add --transport http meme-labs https://www.memelabs.dev/api/mcp
```

Start Claude Code, type `/mcp`, pick **meme-labs** and choose **Authenticate**. To use an API key instead:

```bash
claude mcp add --transport http meme-labs https://www.memelabs.dev/api/mcp --header "Authorization: Bearer dbb_your_key_here"
```

### Claude Desktop

If your version supports custom connectors, open **Settings**, then **Connectors**, choose **Add custom connector**, paste `https://www.memelabs.dev/api/mcp`, and sign in to Meme Labs.

Otherwise, use the [stdio bridge](#stdio-bridge) config in `claude_desktop_config.json` (Settings, then Developer, then Edit Config) and restart Claude Desktop. The bridge needs an API key.

More: https://www.memelabs.dev/mcp/claude

### ChatGPT

1. Open **Plugins** on ChatGPT web, select the plus button, then **Add custom MCP server**. You do not need to turn on Developer mode.
2. Name it **Meme Labs** and, under **Connection**, enter `https://www.memelabs.dev/api/mcp`.
3. Set authentication to **OAuth**.
4. Review the risk warning, tick **I understand and want to continue**, and select **Create as a plugin**.
5. Install the plugin, then in a chat type `@`, choose Meme Labs, and log in to Meme Labs and press Allow if asked.

Custom connectors depend on your ChatGPT plan.

### Cursor

Save as `.cursor/mcp.json` in a project, or `~/.cursor/mcp.json` for every project, then sign in when Cursor asks:

```json
{
  "mcpServers": {
    "meme-labs": { "url": "https://www.memelabs.dev/api/mcp" }
  }
}
```

This repository is also a Cursor plugin. The manifest is `.cursor-plugin/plugin.json`, `mcp.json` points to the hosted server, and `skills/meme-labs/SKILL.md` holds the meme workflow.

More: https://www.memelabs.dev/mcp/cursor

### VS Code

Add to `.vscode/mcp.json`, or run **MCP: Add Server** from the Command Palette and choose HTTP. Sign in when VS Code asks:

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

If your version does not accept `serverUrl`, use the [stdio bridge](#stdio-bridge).

### Codex

Add this to `~/.codex/config.toml`, then run `codex mcp login meme-labs`:

```toml
[mcp_servers.meme-labs]
url = "https://www.memelabs.dev/api/mcp"
```

### Gemini CLI

```bash
gemini mcp add --transport http meme-labs https://www.memelabs.dev/api/mcp
```

### n8n

In an **MCP Client Tool** node, choose the HTTP transport (HTTP Streamable) and set the URL to `https://www.memelabs.dev/api/mcp`. Use Bearer Auth with your Meme Labs API key, or Header Auth with name `Authorization` and value `Bearer dbb_your_key_here`.

### Any other remote client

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

## Stdio bridge

Use this only if your client can't connect to a remote server. It needs Node.js 18 or newer and an API key from https://www.memelabs.dev/mcp-server. Keys start with `dbb_` and are shown once.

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

To run it from a local checkout:

```bash
git clone https://github.com/foundryequity/memelabs-mcp.git
cd memelabs-mcp
npm install
npm run build
```

Then set `command` to `node` and `args` to `["/absolute/path/to/memelabs-mcp/dist/cli.js"]`, with the same `env`.

```text
memelabs-mcp [options]

  --api-key <key>   Meme Labs API key (starts with dbb_). Prefer MEMELABS_API_KEY.
  --url <url>       Override the remote endpoint (default: https://www.memelabs.dev/api/mcp).
  --debug           Log forwarding details to stderr (never logs the key).
  -h, --help        Show help.
  -v, --version     Show the version.
```

`MEME_LABS_KEY` also works. An environment variable is safer than `--api-key`, because command lines can end up in shell history or process lists. With no key, the bridge exits with a message that points to https://www.memelabs.dev/mcp. If the server rejects the key, each request gets a JSON-RPC error that explains how to fix it.

## Tools

There are 20 tools. The 18 craft tools use no AI from Meme Labs, because your assistant writes the captions. The other two, `ai_image_edit` and `edit_gif`, are opt-in Pro tools that ask for confirmation before they run.

| Tool | What it does |
|---|---|
| `search_templates` | Find formats by what the meme is about. |
| `lookup_template` | Find a format by name or nickname, even misspelled. |
| `browse_templates` | Browse by category, structure, people, origin, object, era, box count or media. |
| `similar_templates` | Find formats that work like one you already have. |
| `get_template` | Read each box's job, voice, word limit and example captions. |
| `trending_templates` | See up to 10 formats that are popular now. |
| `list_styles` | List text styles, fonts, stickers, export sizes and categories. |
| `upload_template` | Make a private template from your own image (Pro). |
| `delete_template` | Delete a template you uploaded. |
| `check_meme` | Check captions against the format before rendering. |
| `render_meme` | Draw captions onto a template, up to 5 memes per call. Counts toward your daily renders. |
| `edit_meme` | Change the text, layout, stickers or template on a meme. |
| `list_memes` | Browse, search or open memes in your library. |
| `save_meme` | Add a title or tags, or favorite a meme. |
| `share_meme` | Get private download links, export sizes and alt text. |
| `get_referral_link` | Get your Creator Program link. |
| `account` | Check your plan, usage, limits, scopes and budgets. |
| `how_to_use` | Read the guide, workflows, limits and error codes. |
| `ai_image_edit` | Change the picture itself with an image model (Pro, opt-in). |
| `edit_gif` | Edit an animated GIF meme by prompt, with captions redrawn on top (Pro, opt-in). |

## Privacy and security

- The bridge only forwards MCP messages between your client and `https://www.memelabs.dev/api/mcp`.
- Your API key is sent only as an `Authorization: Bearer` header to that endpoint and is never logged.
- Keep keys in environment variables or your client's secure settings, never in prompts, screenshots or shared repositories.

## Development

```bash
npm install
npm run build
npm test
npm pack --dry-run
```

## Links

- Setup guide: https://www.memelabs.dev/mcp
- Pricing: https://www.memelabs.dev/pricing
- Comparison with other meme MCP servers: https://www.memelabs.dev/compare/meme-mcp-servers
- Support: support@memelabs.dev

## License

[MIT](./LICENSE) © 2026 Meme Labs. Maintained by the Meme Labs Team.
