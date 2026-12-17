# ChargeWise Design System — Material You / Material 3 Expressive

This document describes the unified visual identity, semantic tokens, typography, shapes, iconography, and motion system implemented across ChargeWise.

## 1. Color System (`src/styles/tokens.css`)

All UI surfaces, controls, charts, and map overlays consume semantic CSS custom properties mapped into Tailwind v4 `@theme` tokens in `src/index.css`.

- **Primary (Electric Indigo)**: `--cw-primary: #4F46D8`, `--cw-primary-container: #E6E5FF`, `--cw-on-primary-container: #1B1464`. Used for primary actions, active navigation pills, route lines, and focus states.
- **Secondary (Energetic Teal)**: `--cw-secondary: #007F86`, `--cw-secondary-container: #CCF3F0`, `--cw-on-secondary-container: #00363A`. Used for battery/energy intelligence, charging stops, and secondary actions.
- **Tertiary (Expressive Coral)**: `--cw-tertiary: #DB624B`, `--cw-tertiary-container: #FFE1D8`, `--cw-on-tertiary-container: #5C190C`. Used selectively for destination markers and contextual highlights.
- **Warm Accent**: `--cw-warm: #F3C94F`, `--cw-warm-container: #FFF2C3`, `--cw-on-warm-container: #4F3900`. Used sparingly with dark foregrounds for high-contrast highlights.
- **Surface Hierarchy**: Tinted canvas `#F7F7FC` → Surface Low `#F4F4FA` → Surface Container `#EFEFF8` → Elevated White Surface `#FFFFFF` → Inverse Surface `#252536`.
- **Semantic Status**: Separate accessible tokens for Success (`#1B8A5A` / `#DCF6E8`), Warning (`#C86A00` / `#FFF0D4`), and Error (`#CF2E3D` / `#FFE3E6`).

## 2. Typography (`src/styles/typography.css`)

- **Display & Headings**: `Manrope` (600–800) with fluid responsive sizing (`type-display-lg`, `type-display-md`, `type-headline-lg`, `type-headline-md`, `type-headline-sm`, `type-title-lg`).
- **Interface & Body**: `Inter` (400–600) (`type-body-lg`, `type-body-md`, `type-body-sm`, `type-label-lg`, `type-label-md`).
- **Numeric & Technical Data**: `Roboto Mono` + `tabular-nums` (`.num`, `.font-mono-num`) for battery percentages, distances, energy consumption, coordinates, and timestamps.

## 3. Shape & Elevation System

- Consistent Material 3 Expressive corner scale: `14px`–`18px` inner containers, `20px`–`24px` cards, `28px` expressive feature cards & mobile bottom sheets, `9999px` pill actions and badges.
- Flat tonal separation paired with restrained elevation (`--elev-1`, `--elev-2`, `--elev-3`). Zero thick borders, neon glows, or decorative blobs.

## 4. Motion System (`src/styles/motion.css`)

- Duration tiers: `--dur-micro: 140ms`, `--dur-standard: 220ms`, `--dur-transition: 300ms`, `--dur-layout: 400ms`.
- Emphasized and spring-inspired easing curves applied purposefully to tactile buttons (`.motion-tactile`), interactive cards (`.motion-card`), route transitions, and bottom sheets.
- Full `prefers-reduced-motion: reduce` support disables animations and transforms cleanly.

## 5. Adaptive Navigation & Shared Primitives

- **Desktop**: Sticky top bar with ChargeWise geometric mark, pill active route indicator, and quick `Plan journey` CTA.
- **Mobile**: Compact top header paired with a native Material 3 bottom navigation bar for the four primary destinations (`Home`, `Plan`, `Vehicles`, `Analytics`) with 48px+ touch targets.
- **Shared Components**: `src/components/ui.tsx` (`Button`, `Card`, `Badge`, `IconCircle`, `Segmented`, `Toggle`, `Notice`, `Tip`, `InfoTip`, `SampleTag`, `Skeleton`), `Battery.tsx`, `Select.tsx`, `ChartTooltip.tsx`, `VehicleImage.tsx` (with graceful technical fallback when image assets are absent).
