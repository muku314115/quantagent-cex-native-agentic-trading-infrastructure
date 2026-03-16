# QuantAgent

CEX-Native Agentic Trading Infrastructure — deploy AI trading agents across Binance, OKX, Bybit, KuCoin, and Gate.io.

## Stack

- **Frontend:** React 18 + Vite + Tailwind CSS CDN
- **Server:** Express (serves Vite build output)
- **Charts:** Recharts
- **Routing:** React Router v6

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
# Vite dev server at http://localhost:5173
```

## Production Build

```bash
npm run build   # outputs to dist/
npm start       # Express server on PORT (default 3000)
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT`   | `3000`  | HTTP server port |

## Endpoints

- `GET /health` — health check (JSON)
- `GET /` — serves the React SPA
- `GET /*` — SPA catch-all for client-side routing
