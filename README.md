# ChargeReserve

ChargeReserve is a modern EV Charging Station Finder and Reservation Platform built with Next.js 15, TypeScript, Tailwind, Prisma, and Supabase Postgres.

## Full Project Structure

```text
chargereserve/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── matches/route.ts
│   │   │   ├── reservations/route.ts
│   │   │   └── stations/route.ts
│   │   ├── auth/login/page.tsx
│   │   ├── reservations/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── map/
│   │   │   ├── station-detail-panel.tsx
│   │   │   ├── station-filters.tsx
│   │   │   └── station-map.tsx
│   │   ├── reservations/
│   │   │   └── reservation-form.tsx
│   │   └── providers.tsx
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── supabase-admin.ts
│   │   ├── supabase-browser.ts
│   │   ├── supabase-server.ts
│   │   └── utils.ts
│   └── types/
│       └── domain.ts
├── .env.example
├── .eslintrc.json
├── .gitignore
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## Most Important Files

### 1) Interactive Map + Real-Time Station Discovery

- `src/components/map/station-map.tsx`
  - Leaflet map with OpenStreetMap tiles
  - User location marker + station markers
  - Pin click selects station and opens detailed side panel
- `src/app/api/stations/route.ts`
  - Fetches stations and chargers
  - Applies filters:
    - connector type
    - charging speed
    - operator/provider
    - availability only
    - radius distance
  - Computes distance + ETA and returns sorted closest stations

### 2) Reservation Engine

- `src/components/reservations/reservation-form.tsx`
  - Calendar/datetime picker
  - Duration options (30, 45, 60, 90, 120 mins)
  - Reserve action with API call
- `src/app/api/reservations/route.ts`
  - Prevents double-booking through overlap validation
  - Creates reservation records
  - Returns reservation ID + generated QR code

### 3) Smart “Set My Free Time”

- `src/app/api/matches/route.ts`
  - Receives user free window (`startTime`, `endTime`)
  - Finds chargers available for the whole window
  - Sorts by convenience (distance + availability)
- `src/app/page.tsx`
  - Displays “Best Matches for My Free Time”
  - One-click station selection to reserve quickly

## Database Schema (Prisma)

Defined in `prisma/schema.prisma`:

- `User`
  - Account/auth fields + profile details
  - Relations: vehicles, reservations, favorites, reviews
- `Vehicle`
  - Multiple EVs per user
  - Includes battery size, current SoC, AC/DC acceptance rates
- `ChargingStation`
  - Geospatial fields (latitude/longitude), operator, amenities, photos
  - Relations: chargers, reviews, favorites
- `Charger`
  - Individual ports per station
  - Connector type, speed class, power, voltage/current, live status
- `Reservation`
  - User + charger + time interval + status + QR code
  - Indexed by charger/time for scalable slot checking
- `Favorite`
  - Saved stations per user
- `Review`
  - Community ratings and comments

Enums:
- `ConnectorType`: CCS, CHADEMO, TYPE2, TESLA_NACS
- `ChargerSpeed`: LEVEL2, DC_FAST, ULTRA_FAST
- `ChargerStatus`: AVAILABLE, OCCUPIED, OUT_OF_SERVICE
- `ReservationStatus`: UPCOMING, COMPLETED, CANCELLED

## Seed Data

`prisma/seed.ts` inserts:
- 15 charging stations in Lagos, Nigeria
- 3 chargers per station with mixed connector/speed/status
- demo user + vehicles + reviews

## Supabase Migration + Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
```

3. Create a Supabase project and copy these values into `.env`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL` (pooler, port `6543`)
- `DIRECT_URL` (direct, port `5432`)

4. Generate Prisma client, run migrations, and seed:

```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

5. Run the app:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Supabase Usage in This Project

- **Database**: Prisma uses Supabase Postgres via `DATABASE_URL` and `DIRECT_URL`.
- **Auth-ready clients**:
  - Browser client: `src/lib/supabase-browser.ts`
  - Server client: `src/lib/supabase-server.ts`
  - Service role client: `src/lib/supabase-admin.ts`
- **Realtime-ready**: use the browser/server client to subscribe to charger availability channels when you enable live broadcasts.

## Production Scalability Notes

- Use PostgreSQL indexes and partitioning for high reservation throughput.
- Add Redis for hot availability cache and distributed lock for reservation conflicts.
- Move notifications to async queue (BullMQ/SQS).
- Use Supabase Realtime channels for charger updates.
- Add S3-compatible media storage for station photos/review uploads.
- Integrate NextAuth (Email + Google + Apple) and role-based access controls.
- Add observability (OpenTelemetry + structured logging + alerting).

## Phase 3 (Tools)

| Feature | Route | Notes |
|---------|-------|-------|
| Route charging planner | `/planner` | Almaty → Astana OSRM corridor map |
| Fleet dashboard | `/fleet` | Sample utilization / CO₂ metrics |
| AI reservation assistant | `/assistant` | Rule-based intent parser (swap for LLM later) |
| Tools hub | `/tools` | Links to all Phase 3 surfaces |
| NextAuth | `/auth/login` | Email demo (`demo@chargereserve.app` / `demo`) + Google when `AUTH_GOOGLE_*` set |
| OpenChargeMap | Explore filters | `source=mixed` or `ocm` on `/api/stations` — set `OPENCHARGEMAP_API_KEY` |
| Live refresh | Explore | 45s polling on station list (Supabase Realtime can replace this) |
| Reminders | Explore banner | 30‑minute browser notification demo via `/api/reservations` GET |
| i18n | Header | EN / RU toggle (client dictionaries) |

## Push to GitHub (@OlabodeGenius)

1. Create an empty repo at https://github.com/new named **chargereserve** (no README/license).

2. From the project folder:

```bash
cd chargereserve
git remote add origin https://github.com/OlabodeGenius/chargereserve.git
git push -u origin main
```

Or with GitHub CLI:

```bash
gh auth login
gh repo create OlabodeGenius/chargereserve --public --source=. --remote=origin --push
```

### Supabase Realtime (optional)

Run `supabase/realtime-charger.sql` in the Supabase SQL editor so charger `UPDATE` events stream to Explore.

## Feature Status

- Fully implemented:
  - map-based station discovery
  - location-aware filtering
  - station detail panel
  - reservation with anti-overlap checks and QR confirmation
  - smart free-time matching
  - reservation dashboard
- Scaffolded (ready for extension):
  - production auth providers (Google/Apple)
  - real-time socket broadcasting
  - multilingual i18n
  - charging cost/time calculator
  - route planning integration
