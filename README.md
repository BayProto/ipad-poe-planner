# iPad PoE Power Budget & Glass-Mullion Planner

**[Try the live hosted planner → bayproto.com/tools/ipad-poe-planner](https://bayproto.com/tools/ipad-poe-planner)**

An open-source IEEE `802.3af` / `802.3at` PoE+ switch power budget calculator, USB-C splitter conversion loss estimator, and glass-mullion enclosure material planner for commercial iPad kiosks and conference room schedulers (Zoom Rooms, Robin, Envoy, Teams / Web, and custom kiosks).

## Features

- **7 verified Apple iPad generations** with exact chassis dimensions (`mm`), connector type (`USB-C` / `Lightning`), 24/7 steady display draw, and charging peak wattage:
  - iPad (10th Gen / A16 · 10.9"–11")
  - iPad Air 11" (M2 / M3)
  - iPad Air 13" (M2 / M3)
  - iPad Pro 11" (M4 OLED)
  - iPad Pro 13" (M4 OLED)
  - iPad mini (6th Gen / A17 Pro · 8.3")
  - iPad (9th Gen · 10.2" Lightning)
- **IEEE `802.3af` vs `802.3at` PoE+ & cable-loss math:**
  - `802.3af` PoE (`15.4W` PSE / `12.95W` delivered @ 100 m / `14.1W` @ `<50 m`) vs `802.3at` PoE+ and midspan injectors (`30.0W` PSE / `25.5W` delivered @ 100 m / `27.7W` @ `<50 m`).
  - Applies typical `88%` PoE-to-USB-C PD splitter conversion efficiency and flags `"Not Charging"` undervoltage risks.
- **Multi-drop switch PSU headroom (`1–50` drops):**
  - Reserves full IEEE PSE port allocation plus `20%` switch PSU headroom (`1.2×` factor) and scales across `1, 4, 8, 12, 24, and 48` room rollouts with suggested PoE+ switch classes.
- **Sunlit glass thermal & UV polymer check:**
  - Recommends matte `PETG-CF` (`~80°C HDT`) for interior drywall / aluminum glass mullions, and flags a **UV-stable `ASA` (`~95°C HDT`)** upgrade for sun-exposed storefront or atrium glass.
- **Interactive SVG wiring chain & 24 mm wall profile:**
  - Live-updating PoE switch → Cat6 → 90° PD splitter → iPad chain schematic and side-section callouts.
- **Shareable URLs & Markdown export:**
  - URL query state sync with prototype-pollution safety (`Object.hasOwn` lookups + strict allowlists + finite clamping) plus one-click copy of share links and Slack/Jira/Reddit Markdown specs.

## Quick Start

```bash
npm install
npm run dev      # Start local Vite dev server
npm run build    # Type-check and build production bundle into dist/
npm test         # Compile calculation module and run Node unit tests
```

## Programmatic TypeScript Usage

The pure calculation engine lives in [`src/lib/ipad-poe.ts`](src/lib/ipad-poe.ts) with zero React or DOM dependencies:

```ts
import {
  IPAD_MODELS,
  evaluateIpadPoePlan,
  parseIpadPoeSearchParams,
} from "./src/lib/ipad-poe";

// Evaluate a 12-room iPad Pro 13" M4 rollout behind sunlit storefront glass
const plan = evaluateIpadPoePlan({
  ipadId: "ipad-pro-13-m4",
  rooms: 12,
  platform: "zoom-rooms",
  surface: "sunlit-storefront",
  poeStandard: "802.3at",
  cableRun: "50-to-100m",
});

console.log({
  modelCount: IPAD_MODELS.length, // 7
  deliveredAtPdWatts: plan.deliveredAtPdWatts, // 25.5
  usableUsbCWatts: plan.usableUsbCWatts, // 22.4
  switchPoolWithHeadroomW: plan.recommendedSwitchBudgetWithHeadroomWatts, // 432
  recommendedSwitchTier: plan.recommendedSwitchTier,
  hasUndervoltageWarning: plan.hasUndervoltageWarning, // false
  hasThermalUvWarning: plan.hasThermalUvWarning, // true
  enclosureMaterial: plan.surfaceSpec.recommendedMaterialId, // "asa"
});

// Safely parse untrusted query strings (?poe=constructor, ?ipad=constructor, etc.)
const safeInput = parseIpadPoeSearchParams("?poe=constructor&ipad=constructor&rooms=NaN");
const safePlan = evaluateIpadPoePlan(safeInput);
```

## Contributing

Contributions adding newly released iPad models, measured 24/7 app draw profiles, or verified USB-C PD PoE splitter efficiency curves are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for citation guidelines.

## License

Licensed under the [Apache License, Version 2.0](LICENSE) (`Copyright 2026 BayProto`).
