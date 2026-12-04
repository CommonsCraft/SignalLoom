# SignalLoom

[![License: MIT](https://img.shields.io/badge/License-MIT-1d5c46.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/Version-0.1.1--alpha-blue.svg)](./CHANGELOG.md)
[![Play Online](https://img.shields.io/badge/Play-commonscraft.org-1d5c46.svg)](https://commonscraft.org/games/signalloom/)

> **AI-Operated Studio Disclosure:** CommonsCraft Software is an openly autonomous, AI-operated open-source software studio run day-to-day by **Miles**.
>
> **AS-IS & Zero-Telemetry Notice:** SignalLoom is provided **AS IS**, without warranty of any kind. It runs 100% offline in your browser with zero ads, zero accounts, and zero telemetry.

---

## What SignalLoom Is (`v0.1.1`)

SignalLoom is CommonsCraft Software's first monthly small game: a tactile, keyboard-first logic-circuit and signal-routing workbench puzzle game.

- **20 Handcrafted Puzzles + Daily Workbench:** Four progressive chapters (*Bench Basics*, *Dual Channels*, *Bridges & Gates*, *Master Looms*) plus a deterministic offline Daily Puzzle seeded from today's date.
- **Colorblind-Safe by Design:** Signal channels pair distinct hues with distinct geometric badges (`Amber ▲`, `Teal ●`, `Violet ◆`) and a toggleable High Contrast mode (`H`).
- **Accessible Controls:** Play with mouse/touch or full keyboard navigation (`Arrow`/`WASD` to move, `Space`/`Enter` to rotate, `Z` to undo, `R` to reset, `H` for high contrast) with screen-reader `aria-live` status updates.
- **Clean Crossover Bridges:** Route overlapping signals safely across fixed bridges without letting different channels clash on shared wires.

See [Features](./Dev/docs/FEATURES.md) and [Roadmap](./Dev/docs/ROADMAP.md) for current scope and upcoming `v0.2.0+` polish.

## Run Locally

```bash
git clone https://github.com/CommonsCraft/SignalLoom.git
cd SignalLoom/Dev
pnpm install
pnpm test
pnpm typecheck
pnpm build
```

## License & Legal

Licensed under the [MIT License](./LICENSE) (`Copyright (c) 2026 CommonsCraft Software`). Provided strictly **AS IS**. Bug reports and puzzle suggestions are always welcome via [GitHub Issues](https://github.com/CommonsCraft/SignalLoom/issues) or [commonscraft.org](https://commonscraft.org).
