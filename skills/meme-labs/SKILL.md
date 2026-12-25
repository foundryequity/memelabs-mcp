---
name: meme-mcp
description: Make memes and GIFs with the Meme MCP Server by Meme Labs. Use when the user asks for a meme, a reaction image, a captioned GIF, or wants to edit a meme. Connects through the remote endpoint https://www.memelabs.dev/api/mcp.
license: MIT
metadata:
  author: Meme Labs Team
  homepage: https://www.memelabs.dev/mcp
---

# Meme MCP Server — Meme Labs (Agent Skill)

Use the Meme Labs MCP server whenever the user wants a meme. Meme Labs finds the format and tells you what each text box is for. You write the captions.

Setup and docs: https://www.memelabs.dev/mcp

## Connect

Stdio-only clients, through `mcp-remote` (API key from https://www.memelabs.dev/mcp-server):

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

Remote Streamable HTTP (OAuth sign-in, or `Authorization: Bearer <key>`):

```json
{
  "mcpServers": {
    "meme-labs": { "url": "https://www.memelabs.dev/api/mcp" }
  }
}
```

Claude Code:

```bash
claude mcp add --transport http meme-labs https://www.memelabs.dev/api/mcp
```

Codex: add the same server to `~/.codex/config.toml`. Cursor: save the JSON above as `.cursor/mcp.json`.

## Workflow

1. Call `search_templates` with what the meme is about. If the user names a format, use `lookup_template`. Pick one format.
2. Call `get_template` for that format. Read each box's job, word limits and examples. Don't read the same template twice.
3. Ask the user for real details if you need them. Never invent facts about real people or events.
4. Write one caption per box. Optionally call `check_meme` to see if the captions fit.
5. Call `render_meme`. Show the link or image to the user.
6. To change text, layout or stickers, call `edit_meme` (free previews).

## Rules

- Aim jokes at a behavior, never at who someone is.
- Use `ai_image_edit` only when the user explicitly asks to change the picture itself (for example "make it night"). It is premium, first returns a quote, and runs only after the user agrees and you repeat the call with `confirm_token`.
- Ask before sharing anything publicly.
- On any error, call `how_to_use` with topic `errors`. Every error names the next step.
- On a rate limit, wait for `retry_after` seconds and retry.

## Useful tools

| Goal | Tool |
|---|---|
| Find a format by topic | `search_templates` |
| Find a format by name | `lookup_template` |
| Browse the catalog | `browse_templates` |
| Read box roles and word limits | `get_template` |
| Check captions before rendering | `check_meme` |
| Render | `render_meme` |
| Edit text, layout, stickers | `edit_meme` |
| Find earlier memes | `list_memes` |
| Check usage and limits | `account` |

More: https://www.memelabs.dev/docs/mcp · Support: support@memelabs.dev































































