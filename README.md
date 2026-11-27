# CyberRadar — Live Cyber Attack Map

CyberRadar is a production-grade Next.js 15 web app that visualizes global cyber attack telemetry in real-time with a 3D globe, 2D map fallback, animated arcs, live stats, and SOC-style controls.

## Stack

- Next.js 15 (App Router) + TypeScript strict
- Tailwind CSS v4 + shadcn/ui
- Framer Motion
- react-globe.gl + Three.js
- react-simple-maps (2D mode)
- Zustand
- Recharts
- SSE route (`/api/stream`)

## Features

- Animated hero section with CTA and floating stat cards
- 3D globe (auto-rotation, drag, zoom) + 2D map toggle
- Live attack arcs with target impact pulses (capped for performance)
- HUD: APS, total today, top source/target countries, type donut, severity breakdown
- Terminal-style live feed with hover focus
- Controls: pause/resume, speed, filters (type/severity/country), 2D/3D, fullscreen, sound
- Country details drawer with inbound/outbound counters and sparkline
- Bottom event ticker
- Simulated data badge and educational-use disclaimer
- SEO metadata + Open Graph image + loading splash

## Setup

1. Install dependencies

```bash
npm install
```

2. Configure environment variables

```bash
cp .env.example .env.local
```

3. Run locally

```bash
npm run dev
```

4. Production build

```bash
npm run build
npm run start
```

## Scripts

- `npm run dev` — start development server
- `npm run build` — create production build
- `npm run start` — run production server
- `npm run lint` — run lint checks

## Architecture

- `app/api/stream/route.ts`: SSE endpoint streaming live events
- `lib/dataSource.ts`: data-source abstraction + simulator + real-feed stubs
- `store/cyberStore.ts`: central state and controls
- `hooks/useAttackStream.ts`: EventSource client hook
- `components/cyber/*`: dashboard modules (globe/map, HUD, feed, controls, drawer, ticker, hero)

## Real data adapters

Simulation is the default source. Adapter stubs are prepared for:

- abuse.ch
- AbuseIPDB
- GreyNoise
- Cloudflare Radar

To integrate a real feed:

1. Set `ATTACK_DATA_SOURCE` in `.env.local`.
2. Implement adapter logic inside `lib/dataSource.ts` under `StubRealFeedDataSource` replacement.
3. Normalize incoming payloads to the `AttackEvent` shape.

## Notes

- This app is designed for visualization/education by default.
- Generated events do **not** represent real incidents unless a real adapter is implemented.
