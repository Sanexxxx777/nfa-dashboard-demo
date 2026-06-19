# NFA Dashboard (demo)

Monitoring dashboard for a trading-bot fleet — overview, per-bot stats, server health,
P2P finance ledger, tasks, alerts and AI analysis. Built with **Next.js (App Router)**.

> **Demo build.** This public version runs entirely on mock data. All real infrastructure
> (server IPs, wallet addresses, bot names, SSH collectors, personal finance records) has been
> removed and replaced with generic placeholders. No secrets, no external calls, no real data.

## Features

- **Overview** — fleet-level KPIs and progress widgets
- **Bots** — per-bot performance, coins, daily PnL
- **Servers** — CPU / RAM / process metrics
- **Finance** — P2P deposit/withdraw ledger (USD ↔ RUB)
- **Tasks**, **Alerts**, **Subscriptions**, **Settings**

## Stack

Next.js · React · TypeScript · Tailwind. Bilingual UI (EN/RU).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

API routes return static demo data out of the box. Optional integrations (SSH metrics,
Gemini AI analysis, Telegram/price alerts) activate only if you set the corresponding
environment variables — see `.env.example`.

## Author

**Sanexxxx777** · github.com/Sanexxxx777

## License

MIT — see [LICENSE](LICENSE).
