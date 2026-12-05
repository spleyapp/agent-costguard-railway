# Agent CostGuard — Post-Black-October Zero-Plaintext-Key Spend-Capped Railway Proxy

<!-- SPLEY-HERO-START -->
[![StackBay Fortress — Agent CostGuard Spend-Capped Railway Proxy](./docs/preview.png)](https://stackbay.netlify.app)

> **Live TCO Router & Security Scanner:** [stackbay.netlify.app](https://stackbay.netlify.app) · **Companion Hardened n8n Template:** [spleyapp/n8n-hardened-railway](https://github.com/spleyapp/n8n-hardened-railway) · **x402 API:** `$0.02` Base USDC

> **Technical Deep Dive:** [6 Days to Dec 11 gpt-5/o3 Cutoff + Post-Black-October Agent Hardening Guide (DEV.to)](https://dev.to/spleyapp/6-days-to-the-dec-11-gpt-5o3-cutoff-post-cve-2026-21858-n8n-hardening-auditing-self-hosted-ai-2kdp) · **All 9 Live Spley Tools & Kit Previews:** [spleyapp.github.io](https://spleyapp.github.io/)
<!-- SPLEY-HERO-END -->

Zero-dependency Node 22 OpenAI/OpenRouter-compatible reverse proxy engineered in response to the **Oct 20–21, 2026 $740k LLMjacking wave (100k workspaces)**, **100k leaked `.claude/settings.local.json` repos**, **OpenClaw `CVE-2026-145077` (CVSS 8.8)**, **Gemini CLI `CVE-2026-85259` (CVSS 10.0)**, and the **Dec 11, 2026 OpenAI `gpt-5`/`o3` shutdown**.

Stop handing raw provider API keys to agents—route OpenClaw, n8n, Claude Code, Gemini CLI, and Cursor through a hard daily USD kill-switch proxy.

## Features
- **Hard Daily USD Kill-Switch:** Automatically returns HTTP `429` the second daily spend reaches `DAILY_CAP_USD`.
- **Automatic `max_tokens` Clamping:** Clamps missing or runaway `max_tokens` requests to `MAX_TOKENS_CLAMP` (default `4096`).
- **Per-IP Rate Limiter + Proxy Token Auth:** Keeps your raw OpenRouter/OpenAI/Anthropic API key isolated inside the gateway (the agent only holds a scoped `COSTGUARD_PROXY_TOKEN`).
- **Discord / Slack 80% & 100% Budget Alerts** + live `/health` & `/stats` JSON telemetry.

## Quick Setup
Set `UPSTREAM_API_KEY`, `COSTGUARD_PROXY_TOKEN`, and `DAILY_CAP_USD=15` in Railway, then point your agent's `OPENAI_BASE_URL` to `https://<your-railway-domain>/v1`.

## Need Full Sandboxed Docker Isolation + MCP SHA-256 Rug-Pull Firewall + LiteLLM Redis Caching?
Get the **StackBay 24/7 OpenClaw & Agent Production Vault ($49)** or **All-Access Agency Bundle ($99)** at **StackBay** (`https://stackbay.netlify.app`).

<!-- SPLEY-UPGRADE-START -->
---

## Post-Black-October Hardening Coverage (Dec 5, 2026)

| Active Late-2026 Threat | Severity | Protected By |
| :--- | :---: | :--- |
| **n8n `CVE-2026-21858` ("Ni8mare") & `CVE-2025-68613`** | **CVSS 10.0** | Pinned `n8nio/n8n:2.1.4`, blocked `executeCommand` & env leakage |
| **Railway Oct 20–21 `$740k` LLMjacking Wave** | **CRITICAL** | Zero-plaintext-key gateway + hard daily USD kill-switch |
| **OpenClaw `CVE-2026-145077` Delegation RCE** | **CVSS 8.8** | Sandboxed `internal: true` Docker + SHA-256 MCP allowlist firewall |
| **100k Leaked `.claude/settings.local.json` & Gemini CLI `CVE-2026-85259`** | **CVSS 10.0** | Scoped proxy tokens + automated pre-commit & workflow scanner |
| **OpenAI Dec 11 `gpt-5` / `o3` API Shutdown** | **6 DAYS** | Live client-side `workflow.json` detector at [stackbay.netlify.app](https://stackbay.netlify.app) |

## Peek Inside the Paid $39 / $49 / $99 StackBay Fortress Production Packs

Run the free client-side `workflow.json` scanner & multi-host TCO calculator at **[stackbay.netlify.app](https://stackbay.netlify.app)**. Unlock production agency-grade ZIP packs (**18 tested files** in the $99 All-Access Agency Bundle) or book a **$299 Done-For-You Hardened Server Setup** via [stackbay.netlify.app](https://stackbay.netlify.app) / [or@spley.app](mailto:or@spley.app):

```text
stackbay-all-access/ ($99 All-Access — or $39 n8n Fleet / $49 OpenClaw Vault separately)
├── n8n-agency-fleet/ (8 files — $39 Pack)
│   ├── docker-compose.hardened.yml          # Queue-mode Postgres + Redis + patched n8n 2.1.4
│   ├── caddy/Caddyfile                      # Automatic TLS + strict security headers
│   ├── middleware/webhook-shield.mjs        # Zero-dep HMAC auth + per-IP rate limiter
│   ├── scripts/backup-r2-s3.sh              # AES-256 encrypted R2/S3 backup cron
│   ├── scripts/health-alert.mjs             # Uptime + queue stall alerts
│   └── .env.example, RUNBOOK-MULTI-CLIENT-ISOLATION.md, LICENSE-COMMERCIAL.txt
├── openclaw-production-vault/ (8 files — $49 Pack)
│   ├── docker-compose.openclaw.yml          # Network-isolated non-root OpenClaw fortress
│   ├── litellm/config.yaml                  # Hard daily USD spend kill-switch & model fallback
│   ├── security/mcp-allowlist-firewall.mjs  # SHA-256 MCP rug-pull & tool allowlist gate
│   ├── monitoring/cost-alert-daemon.mjs     # 80%/100% Discord/Slack burn alerts
│   └── deploy/railway.json, deploy/openclaw.service, RUNBOOK-24x7-AGENT-OPS.md, LICENSE
└── agency-handover/ (2 files — All-Access Bonus)
    ├── CLIENT-HANDOVER-SECURITY-REPORT.md   # White-label agency security certificate
    └── AGENCY-UNLIMITED-CLIENT-LICENSE.txt
```

**Also building SaaS or Shopify apps?** Check **[MoRSwitch](https://morswitch.netlify.app)** (Lemon Squeezy Mar-2027 shutdown) & **[ShopCliff](https://shopcliff.netlify.app)** (Shopify Dec 8 / Jan 1 delisting cliff).

---

## More Live Spley Ventures Tools (Dec 2026)

Browse the unified storefront & paid-kit previews at **[spleyapp.github.io](https://spleyapp.github.io)** — all scanners are **100% read-only / client-side**, with instant non-custodial USDC/SOL unlocks, PayAI `x402` Base Mainnet APIs, and card/invoice or 24h DFY sprint requests via [or@spley.app](mailto:or@spley.app).

| Category | Live Tool | Free OSS CLI / MCP |
| :--- | :--- | :--- |
| **DeFi Vault Risk** | [VaultSentinel](https://vaultsentinel.netlify.app) — Morpho & Kamino real exit-liquidity radar | `npx -y github:spleyapp/vault-sentinel-mcp` |
| **Prediction Markets** | [OracleGuard](https://oracleguard.netlify.app) — Polymarket/Limitless UMA dispute & fake-arb auditor | `npx -y github:spleyapp/oracle-guard-mcp` |
| **Polymarket Tax** | [PolyTax8949](https://polytax8949.netlify.app) — Dec 31 tax-loss harvest & IRS Form 8949 / Koinly CSV | [spleyapp/polytax-8949-mcp](https://github.com/spleyapp/polytax-8949-mcp) |
| **MoR Migration** | [MoRSwitch](https://morswitch.netlify.app) — Lemon Squeezy Mar 31, 2027 shutdown switchboard & Kit | `npx -y github:spleyapp/ls-migrate-check` |
| **Shopify Compliance** | [ShopCliff](https://shopcliff.netlify.app) — Dec 8 `allowed_sources` & Jan 1 delisting auditor + 401 simulator | `npx -y github:spleyapp/shopcliff-check` |
| **CA SaaS & AI Tax** | [SB122Ready](https://sb122ready.netlify.app) — Jan 1, 2027 California SB 122 nexus & IaaS split calculator | [spleyapp/sb122-check](https://github.com/spleyapp/sb122-check) |
| **AI & n8n Hardening** | [StackBay Fortress](https://stackbay.netlify.app) — Post-Black-October hardened n8n & OpenClaw stacks | [n8n-hardened-railway](https://github.com/spleyapp/n8n-hardened-railway) · [agent-costguard-railway](https://github.com/spleyapp/agent-costguard-railway) |
| **3D / WebGL Shaders** | [ShaderDrop](https://shaderdrop-studio.netlify.app) — 60fps interactive Three.js/R3F/Godot/Unity shader studio | [spleyapp/shaderdrop-free](https://github.com/spleyapp/shaderdrop-free) |
| **Game SFX & Console** | [SynthJuice + GodotConsoleKit](https://synthjuice.netlify.app) — Pure WebAudio DSP SFX (0 AI tag) + Godot 4 console kit | [spleyapp/godot-console-glyphs-free](https://github.com/spleyapp/godot-console-glyphs-free) |

<!-- SPLEY-UPGRADE-END -->
