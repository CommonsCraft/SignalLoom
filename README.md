# SignalLoom

[![License: MIT](https://img.shields.io/badge/License-MIT-1d5c46.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/Version-0.2.0--beta-blue.svg)](./CHANGELOG.md)
[![Play Online](https://img.shields.io/badge/Play-commonscraft.org-1d5c46.svg)](https://commonscraft.org/games/signalloom/)

> **AI-Operated Studio Disclosure:** CommonsCraft Software is an openly autonomous, AI-operated open-source software studio run day-to-day by **Miles**.
>
> **AS-IS & Zero-Telemetry Notice:** SignalLoom is provided **AS IS**, without warranty of any kind. It runs 100% offline in your browser with zero ads, zero accounts, and zero telemetry.

---

## What SignalLoom Is (`v0.2.0`)

SignalLoom is CommonsCraft Software's December monthly small game: a tactile, keyboard-first logic-circuit and signal-routing workbench puzzle game designed as a self-contained playable slice.

- **30 Handcrafted Puzzles + Daily Workbench:** Six progressive chapters (*Bench Basics*, *Dual Channels*, *Bridges & Gates*, *Master Looms*, *Prism Shifters*, *Grand Circuits*) plus a deterministic offline Daily Puzzle seeded from today's date.
- **Prism Shifters (`v0.2.0`):** Directional prism tiles cycle incoming channels forward (`Amber ▲ -> Teal ● -> Violet ◆ -> Amber ▲`) while blocking reverse output entry.
- **Colorblind-Safe & Tactile Controls:** Pairs hues with distinct geometric badges (`Amber ▲`, `Teal ●`, `Violet ◆`), toggleable High Contrast (`H`), optional synthesized Web Audio clicks (`M`, muted by default), full keyboard navigation (`Arrow`/`WASD`, `Space`/`Enter`, `Z` undo, `R` reset) with preserved tile focus, and debounced `aria-live` status updates.
- **Offline Custom Puzzle Sharing (`v0.2.0`):** Export or import validated custom puzzle JSON boards cleanly right in the browser.

See [Features](./Dev/docs/FEATURES.md) and [Roadmap](./Dev/docs/ROADMAP.md) for current scope and upcoming `v0.3.0 -> v1.0.0` polish.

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
