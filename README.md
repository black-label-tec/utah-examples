# Utah examples

Small programs and client settings for the [Utah](https://aithatsee.com/) API and MCP server. Copy one and change it. No dependencies, Node 20 or newer.

Utah is a direct-answer AI workspace for software engineering, systems internals and authorized security research. One key works with the OpenAI, Anthropic and Gemini wire formats and with a 16-tool MCP server.

| File | What it does | Needs a key |
| --- | --- | --- |
| [`look.mjs`](look.mjs) | The models, endpoints and plans, read from the service itself. | no |
| [`chat.mjs`](chat.mjs) | One question, one answer and its usage receipt. | yes |
| [`mcp/`](mcp) | Settings for Claude Code, Cursor, VS Code and Codex. | yes |

```console
$ node look.mjs
Utah 2026.11.12.265
  model     utah  Utah Auto Route
  model     utah-ultrafast  Utah Light speed
  model     utah-core  Utah 0 Boundaries
```

Keys: [aithatsee.com/utah/developers](https://aithatsee.com/utah/developers). Keep the key in `UTAH_API_KEY`; the settings here name the variable and never hold the key.

## Know before you build on it

- **Text in, text out.** Tool definitions your client declares are not passed to the model, so Claude Code, Codex CLI and Gemini CLI can talk to Utah but cannot run their own tools with it. For agent work, attach the MCP server.
- **A request is billed when it is made.** `chat.mjs` never repeats one by itself.
- **20 model requests a minute** per key. A 429 carries `Retry-After`; `chat.mjs` hands it to you.
- **Long conversations are shortened.** Past 22,000 characters the oldest messages are left out; the latest is always sent whole.
- **Security tools are for targets you own or may test.** Utah checks ownership by DNS or HTTPS before it scans.

## Reference

[Developer page](https://aithatsee.com/utah/developers) · [OpenAPI](https://aithatsee.com/utah/openapi.json) · [Help](https://aithatsee.com/help) · [Status](https://aithatsee.com/status) · [Changelog](https://aithatsee.com/changelog)

## Tests

`npm test` runs offline. `npm run test:live` also asks the public endpoints; it runs here every Monday, so an example that stops working is noticed.

MIT. Utah is made by [Black Label Tech](https://blacklabeltec.com/).
