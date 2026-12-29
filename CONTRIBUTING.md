# Contributing

Thanks for helping keep the iPad PoE Power Budget & Glass-Mullion Planner accurate for workplace IT and commercial AV teams.

## Adding New iPad Generations

When opening a PR to add or update an entry in `src/lib/ipad-poe.ts` (`IPAD_MODELS`):

1. **Cite official Apple technical specifications** for chassis dimensions (`heightMm`, `widthMm`, `depthMm`) and connector type (`USB-C` or `Lightning`).
2. **Document power draw assumptions** (`steadyWatts` and `peakWatts`) with either official Apple adapter specs or reproducible inline USB-C PD meter measurements at typical conference-room display brightness.
3. **Add or update unit tests** in `tests/ipad-poe.test.mjs` covering `802.3af` warning behavior and `802.3at` headroom calculations for the new model.

## Updating PoE Splitter Efficiency Specs

`POE_STANDARDS` currently models a conservative `0.88` (`88%`) DC-DC conversion efficiency for typical IEEE `802.3af` / `802.3at` PoE-to-USB-C PD splitters. When proposing efficiency updates or new splitter profiles:

- Cite the manufacturer datasheet (load curve / thermal derating) or bench measurements across `5V/9V/12V/15V` PD rails.
- Preserve worst-case `100 m` Cat6 DC loop resistance delivery bounds (`12.95W` for `802.3af`, `25.5W` for `802.3at`).

## Verification Before Submitting a PR

```bash
npm run typecheck
npm run build
npm test
```

All PRs should pass TypeScript strict checking, Vite production build, and Node unit tests with zero warnings.
