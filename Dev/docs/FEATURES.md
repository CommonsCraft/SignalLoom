# SignalLoom — Feature Ledger & Code Map

**Synced Version:** `1.0.0` (`2026-12-13`)

| Feature | Status | Version Added | Primary Code Location | 1-Line Summary |
| :--- | :--- | :--- | :--- | :--- |
| Deterministic Circuit & Prism Solver | Shipped | `0.2.0` | `Dev/src/features/engine/circuit.ts` | BFS signal routing, bridge isolation, directional Prism Shifters, and clash checks |
| 40 Handcrafted Levels + Daily | Shipped | `1.0.0` | `Dev/src/features/levels/catalog*.ts` | 8 progressive chapters (`Levels 1–40`) plus offline Daily Puzzle |
| Chapter-Grouped Campaign Dialog | Shipped | `1.0.0` | `Dev/src/features/game/dialogViews.ts` | Chapter-grouped selector with campaign solved & `★ Par` completion tracker |
| Interactive Board Editor | Shipped | `0.3.0` | `Dev/src/features/levels/boardEditor.ts` | Visual `4x4`–`6x6` grid editor with live validation, scrambling, and instant play |
| Standalone Offline HTML Export | Shipped | `0.3.0` | `Dev/src/features/levels/standaloneExport.ts` | Self-contained zero-CDN playable HTML exporter for any built-in or editor board |
| Gamepad & Touch Support + PWA | Shipped | `0.3.0` | `Dev/src/features/game/gamepadInput.ts` | Event-gated Gamepad polling, responsive tile sizing, par badges, and `sw.js` |
| Custom Puzzle JSON Codec | Shipped | `0.2.0` | `Dev/src/features/levels/customCodec.ts` | Validated offline JSON export and import for sharing community boards |
| Colorblind-Safe SVG Board | Shipped | `0.2.0` | `Dev/src/features/game/boardSvg.ts` | Distinct ▲/●/◆ badges, directional prism chevrons, and High Contrast theme |
| Optional Web Audio Tactile SFX | Shipped | `0.2.0` | `Dev/src/features/audio/synthSfx.ts` | Muted-by-default synthesized click, clash, and solve tones (`M` toggle) |
| Keyboard-First UI & Persistent Live Status | Shipped | `0.2.0` | `Dev/src/features/game/gameUi.ts` | Focus-preserving tile grid, undo/reset, dialogs, and debounced `aria-live` |
