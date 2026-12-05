import assert from "node:assert/strict";
import http from "node:http";
import { createCostGuardServer } from "./server.mjs";

// Spin up a mock upstream LLM endpoint locally to verify max_tokens clamping & daily USD kill-switch!
const mockUpstream = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        echoMaxTokens: body.max_tokens,
        usage: { prompt_tokens: 1000, completion_tokens: 1000, cost: 0.6 },
      })
    );
  });
});

await new Promise((r) => mockUpstream.listen(0, "127.0.0.1", r));
const upPort = mockUpstream.address().port;

const guard = createCostGuardServer({
  upstreamBase: `http://127.0.0.1:${upPort}`,
  proxyToken: "secret-test-token",
  dailyCapUsd: 1.0,
  maxTokensClamp: 2048,
});
await new Promise((r) => guard.listen(0, "127.0.0.1", r));
const gPort = guard.address().port;
const base = `http://127.0.0.1:${gPort}`;

try {
  // 1. Health check
  const h = await fetch(`${base}/health`).then((r) => r.json());
  assert.equal(h.ok, true);

  // 2. Reject missing proxy token
  const unauth = await fetch(`${base}/v1/chat/completions`, { method: "POST", body: "{}" });
  assert.equal(unauth.status, 401);

  // 3. Clamp excessive max_tokens (32000 -> 2048) & track $0.60 spend
  const r1 = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer secret-test-token" },
    body: JSON.stringify({ model: "gpt-5", max_tokens: 32000, messages: [{ role: "user", content: "hi" }] }),
  });
  assert.equal(r1.status, 200);
  const d1 = await r1.json();
  assert.equal(d1.echoMaxTokens, 2048);

  // 4. Second request pushes spend to $1.20 >= $1.00 cap
  const r2 = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer secret-test-token" },
    body: JSON.stringify({ model: "gpt-5", messages: [] }),
  });
  assert.equal(r2.status, 200);

  // 5. Third request MUST trip hard daily kill-switch (HTTP 429)!
  const r3 = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer secret-test-token" },
    body: JSON.stringify({ model: "gpt-5", messages: [] }),
  });
  assert.equal(r3.status, 429);
  const d3 = await r3.json();
  assert.match(d3.error, /spend cap reached/i);

  console.log("PASS agent-costguard-railway unit tests (auth, max_tokens clamp, hard $1 kill-switch)!");
} finally {
  guard.close();
  mockUpstream.close();
}
