# Tactical Intelligence — Football Intelligence Lab 06

**Interactive tactical analysis of Spain's seven UEFA EURO 2024 matches.**  
By Joaquín Ferraro Gutiérrez · Football Intelligence

[Portfolio / Lab 06](https://footintelligence.framer.website/lab/tactical-intelligence) · [Standalone dashboard (EN)](https://joakofg7.github.io/tactical-intelligence/?lang=en) · [Dashboard (ES)](https://joakofg7.github.io/tactical-intelligence/?lang=es)

## What the dashboard does

- Explore all seven matches, from the group stage to the final.
- Compare both teams across eight tactical indicators, with period and play-pattern filters.
- Switch between passing networks, progressive actions, completed passes, pressure maps and shot maps.
- Select an individual player on the pitch or in the contribution table.
- View full-match cumulative expected goals (xG).
- Switch between English and Spanish.

The dashboard is a standalone React/TypeScript application adapted from the interactive component used in the portfolio. It does not depend on Framer, a backend or an API key.

## Methodology

| Metric | Definition |
|---|---|
| Pass accuracy | Successful pass events / attempted pass events. |
| Progressive action | Completed pass or carry advancing at least 10 longitudinal units on the StatsBomb 120 × 80 pitch. |
| Final-third entry | Completed pass or carry starting at x < 80 and ending at x ≥ 80. |
| Pressures | Recorded StatsBomb Pressure events. The map aggregates starts in 10 × 10 coordinate cells. |
| xG | Sum of the original StatsBomb shot-level expected-goals values; not a custom xG model. |
| Passing network | Mean pass-start and reception locations; undirected connections with at least three completed passes per player pair. Nodes require at least six passing involvements. |
| Individual contribution | Event counts attributed to the player. Ordered by progressive actions, then completed passes. |

The score and cumulative xG timeline always represent the full match; other metrics follow selected filters. Coordinates are normalized and represent event locations, not physical tracking data or actual formations. Distances, speeds and continuous positioning cannot be inferred. Definitions may differ from other providers.

## Architecture

- `src/TacticalIntelligence.tsx` — React dashboard, event loading, spatial graphics, filters and tables.
- `src/analytics.mjs` — pure event classification and calculation functions.
- `src/main.tsx` — standalone page shell and language selector.
- `tests/analytics.test.mjs` — synthetic event tests.
- `.github/workflows/pages.yml` — test, build and GitHub Pages deployment.

Events and lineups are requested on demand from the original StatsBomb Open Data repository and cached in browser memory during the session. No raw event dataset, credentials, or club-private data are committed. Internet access to the data source remains necessary.

## Run locally

Requires Node.js 22+ and npm.

```bash
npm install
npm test
npm run dev
```

Open the URL Vite prints. To build for static hosting:

```bash
npm run build
npm run preview
```

GitHub Pages is configured using GitHub Actions. In repository Settings → Pages, select GitHub Actions as the publishing source.

## Data attribution

![StatsBomb](https://raw.githubusercontent.com/hudl/open-data/master/img/SB%20-%20Icon%20Lockup%20-%20Colour%20positive.png)

Data: [StatsBomb Open Data](https://github.com/hudl/open-data), UEFA Euro 2024. The dashboard fetches the source data directly; use of those data is governed by the [source dataset's terms](https://github.com/hudl/open-data/blob/master/LICENSE.pdf). No endorsement by StatsBomb is implied.

## Español

Laboratorio interactivo de análisis táctico de los siete partidos de España en la Eurocopa 2024. Permite comparar ambos equipos, seleccionar jugadores y periodos, explorar cinco visualizaciones espaciales y consultar el xG acumulado. Las métricas se calculan a partir de eventos históricos de StatsBomb y no representan datos de tracking. La versión autónoma funciona sin Framer y ofrece un selector ES/EN.
