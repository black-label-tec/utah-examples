#!/usr/bin/env node
// One question, one answer, with its receipt.   UTAH_API_KEY=... node chat.mjs "Why does my TLS handshake fail?"
// A model request is billed when it is made, so nothing here repeats one by itself. A 429 says when to come back.
const BASE = "https://aithatsee.com/utah/v1";

export async function ask(text, { key, model = "utah-ultrafast", fetch: send = fetch } = {}) {
  const response = await send(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ model, messages: [{ role: "user", content: text }] }),
    signal: AbortSignal.timeout(180_000),
  });
  if (response.status === 429) {
    const seconds = Number(response.headers.get("retry-after")) || 60;
    throw Object.assign(new Error(`Too many requests. Try again in ${seconds} s.`), { code: "RATE_LIMITED", seconds });
  }
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Utah answered ${response.status}: ${answer.error?.message ?? answer.error ?? ""}`);
  return { text: answer.choices?.[0]?.message?.content ?? "", receipt: answer.utah_usage ?? null };
}

if (process.argv[1]?.endsWith("chat.mjs")) {
  const [text, model] = process.argv.slice(2);
  if (!text || !process.env.UTAH_API_KEY) {
    console.error('usage: UTAH_API_KEY=... node chat.mjs "<question>" [utah-ultrafast|utah-core]');
    process.exitCode = 2;
  } else {
    const { text: said, receipt } = await ask(text, { key: process.env.UTAH_API_KEY, model });
    console.log(said);
    if (receipt) console.error(JSON.stringify(receipt));
  }
}
