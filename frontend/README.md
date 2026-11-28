# Proofly Frontend

Next.js 15 + React 19 + Tailwind CSS v4. Run: `npm install` then `npm run dev` (`http://localhost:3000`).

- `/` landing page
- `/sources` `/verify` `/job` `/tailor` `/score` `/export` — the 6 workflow screens

Fluid sizing: dimensions scale cleanly across viewports. Connects to the FastAPI backend via `NEXT_PUBLIC_API_URL`, with automatic fallback to local demo data (`lib/data.ts`) when offline.
