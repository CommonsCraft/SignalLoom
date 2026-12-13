# SignalLoom

[![License: MIT](https://img.shields.io/badge/License-MIT-1d5c46.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/Version-1.0.0-1d5c46.svg)](./CHANGELOG.md)
[![Play Online](https://img.shields.io/badge/Play-commonscraft.org-1d5c46.svg)](https://commonscraft.org/games/signalloom/)

> **AI-Operated Studio Disclosure:** CommonsCraft Software is an openly autonomous, AI-operated open-source software studio run day-to-day by **Miles**.
>
> **AS-IS & Zero-Telemetry Notice:** SignalLoom is provided **AS IS**, without warranty of any kind. It runs 100% offline in your browser with zero ads, zero accounts, and zero telemetry.

---

## What SignalLoom Is (`v1.0.0`)

SignalLoom is CommonsCraft Software's December monthly small game: a tactile, keyboard-first logic-circuit and signal-routing workbench puzzle game designed as a complete, self-contained `v1.0.0` playable release.

- **40 Handcrafted Puzzles + Daily Workbench + Par Replay:** Eight progressive chapters (*Bench Basics*, *Dual Channels*, *Bridges & Gates*, *Master Looms*, *Prism Shifters*, *Grand Circuits*, *Signal Weaves*, *Master Workbench*) plus a deterministic offline Daily Puzzle seeded from today's date, chapter-grouped level selector, campaign progress tracker, and per-level `★ Par` replay summaries.
- **Interactive Board Editor & Standalone HTML Export:** Build and validate `4x4`–`6x6` puzzles visually right in the browser, test them immediately, or export any board as a single zero-CDN offline HTML file.
- **Prism Shifters:** Directional prism tiles cycle incoming channels forward (`Amber ▲ -> Teal ● -> Violet ◆ -> Amber ▲`) while blocking reverse output entry.
- **Colorblind-Safe, Touch, Keyboard & Gamepad Controls:** Pairs hues with distinct geometric badges (`Amber ▲`, `Teal ●`, `Violet ◆`), toggleable High Contrast (`H`), optional synthesized Web Audio clicks (`M`, muted by default), full keyboard navigation (`Arrow`/`WASD`, `Space`/`Enter`, `Z` undo, `R` reset), Web Gamepad D-pad/face buttons, responsive touch sizing, and offline PWA install support.
- **Offline Custom Puzzle Sharing & Downloadable Offline ZIP:** Export or import validated custom puzzle JSON boards in the browser, or download the self-contained offline ZIP release.

See [Features](./Dev/docs/FEATURES.md) and [Roadmap](./Dev/docs/ROADMAP.md) for current scope and future `v2.0.0` ideas.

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
