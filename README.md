# Agent CostGuard — Post-Black-October Zero-Plaintext-Key Spend-Capped Railway Proxy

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
