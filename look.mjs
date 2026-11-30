#!/usr/bin/env node
// What Utah offers right now, from the service itself. No key needed.
const BASE = "https://aithatsee.com/utah";

export async function get(path) {
  const response = await fetch(BASE + path, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

export async function main() {
  const { models, protocols, version } = await get("/v1/harnesses");
  console.log(`Utah ${version}`);
  for (const m of models) console.log(`  model     ${m.id}  ${m.label}`);
  for (const [name, p] of Object.entries(protocols)) console.log(`  endpoint  ${p.method ?? "POST"} ${p.endpoint ?? Object.values(p).find((v) => String(v).startsWith("https://"))}  ${name}`);
  const { plans } = await get("/api/plans");
  for (const p of plans) console.log(`  plan      ${p.name}  $${p.price_cents / 100} a month or $${p.annual_cents / 100} a year`);
}

if (process.argv[1]?.endsWith("look.mjs")) await main();
