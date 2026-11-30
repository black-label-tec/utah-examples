import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ask } from "../chat.mjs";

const answer = (status, body, headers = {}) => async () => new Response(JSON.stringify(body), { status, headers });

test("the text and the receipt come back", async () => {
  const body = { choices: [{ message: { content: "because" } }], utah_usage: { credits: 1 } };
  assert.deepEqual(await ask("why", { key: "k", fetch: answer(200, body) }), { text: "because", receipt: { credits: 1 } });
});

test("a 429 says when to come back and is not sent again", async () => {
  let sent = 0;
  const send = async () => (sent++, new Response("{}", { status: 429, headers: { "retry-after": "60" } }));
  await assert.rejects(ask("x", { key: "k", fetch: send }), { code: "RATE_LIMITED", seconds: 60 });
  assert.equal(sent, 1);
});

test("a failed request is an error, not an empty answer", async () => {
  await assert.rejects(ask("x", { key: "k", fetch: answer(401, { error: "key required" }) }), /401: key required/);
});

test("the client settings are valid and name the key's variable, never a key", () => {
  for (const f of ["claude-code.mcp.json", "cursor.json", "vscode.json"]) {
    const text = readFileSync(new URL(`../mcp/${f}`, import.meta.url), "utf8");
    JSON.parse(text);
    assert.match(text, /UTAH_API_KEY\}/);
  }
});

test("live: what needs no key answers without one, and the MCP server asks for one", { skip: !process.env.LIVE }, async () => {
  const { get } = await import("../look.mjs");
  assert.ok((await get("/v1/harnesses")).models.length >= 2);
  assert.ok((await get("/api/plans")).plans.length >= 1);
  const r = await fetch("https://aithatsee.com/utah/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  assert.equal(r.status, 401);
});
