# ChargeWise — EV Scooter Trip Planner

ChargeWise helps electric two-wheeler riders plan Bengaluru journeys with battery-aware routing, charging-stop discovery and practical EV comparisons. The application is built with React, TypeScript and Vite.

## What is included

- **Live trip planner:** choose a start and destination, select a supported electric scooter, set the current battery percentage and safety reserve, then review route feasibility and suggested charging stops.
- **Map-based planning:** search for Bengaluru places, use the map to select locations, and view route and charging-station information.
- **Vehicle comparison:** compare supported Ather, Ola, TVS and Bajaj electric scooters using manufacturer specifications and clearly labelled ChargeWise estimates.
- **Range model and analytics:** explore battery/range estimates and ride analytics. Sample analytics are labelled as sample data and are not represented as actual rider history.
- **Responsive interface:** desktop and mobile layouts, accessible navigation, loading and error states.

## Run locally

Requirements: Node.js 22 or newer and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Create and preview a production build:

```bash
npm run build
npm run preview
```

## Environment variables

The planner works without provider keys using the configured OpenStreetMap-based services and fallback routing providers. Optional values can be added to `.env.local`:

| Variable              | Purpose                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `VITE_MAPTILER_KEY`   | Optional MapTiler browser key for the streets basemap. Without it, OpenStreetMap tiles are used. |
| `VITE_ORS_API_KEY`    | Optional OpenRouteService key. OSRM providers remain available as fallbacks.                     |
| `VITE_PHOTON_URL`     | Override the Photon place-search endpoint.                                                       |
| `VITE_NOMINATIM_URL`  | Override the Nominatim geocoding endpoint.                                                       |
| `VITE_OSRM_URL`       | Override the primary OSRM routing endpoint.                                                      |
| `VITE_OVERPASS_URL`   | Override the Overpass charging-station query endpoint.                                           |
| `VITE_OPEN_METEO_URL` | Override the Open-Meteo API base URL.                                                            |

Any `VITE_*` value is bundled into browser code. Do not put private credentials in these variables. Restrict public browser keys to the deployed domains and local development origin, and never commit `.env.local`.

## Deployment

The `main` branch of `mdibrahim-ux/Charge-Wise` is connected to the existing Vercel project `charge-wise`. Pushing a commit to `main` triggers its production deployment. The `vercel.json` rewrites keep the planner, vehicle and analytics paths available on direct visits and refreshes.

## Data and service notes

Place search and geocoding use Photon and Nominatim; road routing uses OpenRouteService when configured and OSRM fallbacks otherwise; charging-station discovery uses Overpass and OpenStreetMap data; weather uses Open-Meteo. These are external public services, so their availability, rate limits and station data freshness depend on the providers. A mapped charging point should be independently checked before relying on it during a journey.
