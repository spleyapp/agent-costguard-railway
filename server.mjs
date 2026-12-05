/**
 * StackBay Agent CostGuard — Zero-Dep Node 22 Hard Daily USD Spend-Cap & Rate-Limit LLM Proxy
 * Point OPENAI_BASE_URL / OpenClaw / n8n / Cursor / Claude scripts at this Railway proxy.
 * Stops runaway agent loops BEFORE they burn $3,000 overnight!
 */

import http from "node:http";
import { timingSafeEqual } from "node:crypto";

export function createCostGuardServer(overrides = {}) {
  const UPSTREAM_BASE = (overrides.upstreamBase || process.env.UPSTREAM_BASE_URL || "https://openrouter.ai/api").replace(/\/$/, "");
  const UPSTREAM_KEY = overrides.upstreamKey ?? process.env.UPSTREAM_API_KEY ?? "";
  const PROXY_TOKEN = overrides.proxyToken ?? process.env.COSTGUARD_PROXY_TOKEN ?? "";
  const DAILY_CAP_USD = Number(overrides.dailyCapUsd ?? process.env.DAILY_CAP_USD ?? 15);
  const MAX_TOKENS_CLAMP = Number(overrides.maxTokensClamp ?? process.env.MAX_TOKENS_CLAMP ?? 4096);
  const RATE_LIMIT_PER_MIN = Number(overrides.rateLimitPerMin ?? process.env.RATE_LIMIT_PER_MIN ?? 60);
  const ALERT_WEBHOOK = overrides.alertWebhook ?? process.env.ALERT_WEBHOOK_URL ?? "";
  // Conservative default blended estimate per 1K tokens when provider doesn't return exact cost
  const DEFAULT_COST_PER_1K_IN = Number(process.env.COST_PER_1K_INPUT_USD || 0.003);
  const DEFAULT_COST_PER_1K_OUT = Number(process.env.COST_PER_1K_OUTPUT_USD || 0.015);

  let currentDay = new Date().toISOString().slice(0, 10);
  let todaySpendUsd = 0;
  let todayRequests = 0;
  let blockedRequests = 0;
  let alerted80 = false;
  let alerted100 = false;
  const ipBuckets = new Map();

  function maybeResetDay() {
    const day = new Date().toISOString().slice(0, 10);
    if (day !== currentDay) {
      currentDay = day;
      todaySpendUsd = 0;
      todayRequests = 0;
      alerted80 = false;
      alerted100 = false;
    }
  }

  function safeEqual(a, b) {
    const ba = Buffer.from(String(a || ""), "utf8");
    const bb = Buffer.from(String(b || ""), "utf8");
    if (ba.length !== bb.length || ba.length === 0) return false;
    return timingSafeEqual(ba, bb);
  }

  function allowRate(ip) {
    const now = Date.now();
    const list = (ipBuckets.get(ip) || []).filter((ts) => now - ts < 60_000);
    if (list.length >= RATE_LIMIT_PER_MIN) {
      ipBuckets.set(ip, list);
      return false;
    }
    list.push(now);
    ipBuckets.set(ip, list);
    return true;
  }

  async function fireAlert(tag, msg) {
    if (!ALERT_WEBHOOK) return;
    await fetch(ALERT_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: `**[Agent CostGuard ${tag}]** ${msg}` }),
    }).catch(() => {});
  }

  const server = http.createServer((req, res) => {
    maybeResetDay();

    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          ok: true,
          service: "agent-costguard",
          day: currentDay,
          todaySpendUsd: Number(todaySpendUsd.toFixed(6)),
          dailyCapUsd: DAILY_CAP_USD,
          killSwitchTripped: todaySpendUsd >= DAILY_CAP_USD,
        })
      );
      return;
    }

    if (req.url === "/stats") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          day: currentDay,
          todaySpendUsd: Number(todaySpendUsd.toFixed(6)),
          dailyCapUsd: DAILY_CAP_USD,
          remainingUsd: Number(Math.max(0, DAILY_CAP_USD - todaySpendUsd).toFixed(6)),
          todayRequests,
          blockedRequests,
          maxTokensClamp: MAX_TOKENS_CLAMP,
        })
      );
      return;
    }

    // Optional proxy bearer auth (strongly recommended in production)
    if (PROXY_TOKEN) {
      const auth = String(req.headers["authorization"] || "").replace(/^Bearer\s+/i, "").trim();
      if (!safeEqual(auth, PROXY_TOKEN)) {
        blockedRequests++;
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Unauthorized: invalid COSTGUARD_PROXY_TOKEN" }));
        return;
      }
    }

    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "local").split(",")[0].trim();
    if (!allowRate(ip)) {
      blockedRequests++;
      res.writeHead(429, { "Content-Type": "application/json", "Retry-After": "60" });
      res.end(JSON.stringify({ error: "Rate limit exceeded (Agent CostGuard)" }));
      return;
    }

    // Hard Daily USD Kill-Switch!
    if (todaySpendUsd >= DAILY_CAP_USD) {
      blockedRequests++;
      if (!alerted100) {
        alerted100 = true;
        fireAlert("KILLSWITCH", `Hard daily budget $${DAILY_CAP_USD} reached! Blocking further LLM requests.`);
      }
      res.writeHead(429, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          error: "Daily USD spend cap reached — kill-switch engaged",
          todaySpendUsd: Number(todaySpendUsd.toFixed(4)),
          dailyCapUsd: DAILY_CAP_USD,
        })
      );
      return;
    }

    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", async () => {
      let bodyBuf = Buffer.concat(chunks);
      let reqJson = null;

      // Clamp max_tokens on JSON chat/completion calls to stop runaway verbosity
      if (bodyBuf.length > 0 && String(req.headers["content-type"] || "").includes("application/json")) {
        try {
          reqJson = JSON.parse(bodyBuf.toString("utf8"));
          if (reqJson && typeof reqJson === "object") {
            const cur = Number(reqJson.max_tokens || reqJson.max_completion_tokens || 0);
            if (!cur || cur > MAX_TOKENS_CLAMP) {
              reqJson.max_tokens = MAX_TOKENS_CLAMP;
            }
            bodyBuf = Buffer.from(JSON.stringify(reqJson), "utf8");
          }
        } catch {
          // forward raw
        }
      }

      const targetUrl = `${UPSTREAM_BASE}${req.url}`;
      const fwdHeaders = {
        "Content-Type": req.headers["content-type"] || "application/json",
        "User-Agent": "StackBay-CostGuard/1.0",
      };
      if (UPSTREAM_KEY) {
        fwdHeaders["Authorization"] = `Bearer ${UPSTREAM_KEY}`;
      } else if (req.headers["authorization"]) {
        fwdHeaders["Authorization"] = req.headers["authorization"];
      }

      try {
        todayRequests++;
        const upRes = await fetch(targetUrl, {
          method: req.method,
          headers: fwdHeaders,
          body: ["GET", "HEAD"].includes(req.method) ? undefined : bodyBuf,
          signal: AbortSignal.timeout(90_000),
        });
        const respBuf = Buffer.from(await upRes.arrayBuffer());

        // Account spend from response usage object
        try {
          const parsed = JSON.parse(respBuf.toString("utf8"));
          const usage = parsed?.usage;
          if (usage) {
            const pTok = Number(usage.prompt_tokens || usage.input_tokens || 0);
            const cTok = Number(usage.completion_tokens || usage.output_tokens || 0);
            const est =
              typeof usage.cost === "number"
                ? usage.cost
                : (pTok / 1000) * DEFAULT_COST_PER_1K_IN + (cTok / 1000) * DEFAULT_COST_PER_1K_OUT;
            todaySpendUsd += est;
            if (!alerted80 && todaySpendUsd >= DAILY_CAP_USD * 0.8) {
              alerted80 = true;
              fireAlert("WARN_80PCT", `Daily LLM spend reached $${todaySpendUsd.toFixed(2)} / $${DAILY_CAP_USD}`);
            }
          }
        } catch {
          // non-JSON or streamed response
        }

        res.writeHead(upRes.status, {
          "Content-Type": upRes.headers.get("content-type") || "application/json",
          "X-CostGuard-Spend-Usd": todaySpendUsd.toFixed(6),
          "X-CostGuard-Remaining-Usd": Math.max(0, DAILY_CAP_USD - todaySpendUsd).toFixed(6),
        });
        res.end(respBuf);
      } catch (err) {
        res.writeHead(502, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Upstream LLM gateway failed", detail: err.message }));
      }
    });
  });

  return server;
}

// Start server when executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 8080);
  const srv = createCostGuardServer();
  srv.listen(port, "0.0.0.0", () => {
    console.log(`[StackBay Agent CostGuard] listening on :${port}`);
  });
}
