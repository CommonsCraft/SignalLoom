// @module: signalloom.features.levels.catalogFinale
// @purpose: Chapters 7-8 finale blueprints (Levels 31-40) completing the 40-puzzle SignalLoom v1.0.0 campaign.
// @depends-on: signalloom.features.levels.catalogExtra
// @exports: FINALE_BLUEPRINTS

import type { ExtraBlueprintDef } from "./catalogExtra";

export const FINALE_BLUEPRINTS: readonly ExtraBlueprintDef[] = [
  {
    id: "lvl-31",
    chapter: "7. Signal Weaves",
    number: 31,
    title: "Chromatic Relay",
    hint: "Branch Amber ▲ after the bridge so one path shifts to Teal ● and the main line stays Amber.",
    parMoves: 10,
    grid: [".. .. S2A .. ..", "S1A P1 C0 P1 X3V", ".. .. T0 P1 X3T", ".. .. L0 I1 X3A"]
  },
  {
    id: "lvl-32",
    chapter: "7. Signal Weaves",
    number: 32,
    title: "Mirror Spectrum",
    hint: "Shift both Violet ◆ lines into Amber ▲, then cascade one branch down into Teal ●.",
    parMoves: 11,
    grid: [".. S2V .. X2A ..", "S1V C0 P1 T2 ..", ".. P2 .. P2 ..", ".. L0 X3A X0T .."]
  },
  {
    id: "lvl-33",
    chapter: "7. Signal Weaves",
    number: 33,
    title: "Double Crossover",
    hint: "Thread Violet ◆ horizontally into Amber ▲ across twin fixed bridges.",
    parMoves: 12,
    grid: [".. S2A .. S2T ..", "S1V C0 P1 C0 X3A", ".. T0 L2 P2 ..", ".. X0A X0A X0V .."]
  },
  {
    id: "lvl-34",
    chapter: "7. Signal Weaves",
    number: 34,
    title: "Triple Switchback",
    hint: "Loop the bottom shift back westward with a reverse-facing prism.",
    parMoves: 17,
    grid: [
      "S1A L2 .. S2T ..",
      ".. P2 ## T0 X3T",
      ".. L0 P1 C0 X3V",
      ".. ## .. P2 ..",
      ".. X1A P3 L3 .."
    ]
  },
  {
    id: "lvl-35",
    chapter: "7. Signal Weaves",
    number: 35,
    title: "Twin Loop Forge",
    hint: "Split Violet ◆ downward while Amber ▲ crosses over and feeds both Teal ● and Violet ◆.",
    parMoves: 14,
    grid: [
      ".. S2V .. X2T ..",
      "S1A C0 P1 T2 ..",
      ".. I0 ## P2 ..",
      ".. T0 P1 C0 X3A",
      ".. X0V .. X0V .."
    ]
  },
  {
    id: "lvl-36",
    chapter: "8. Master Workbench",
    number: 36,
    title: "Triple Bridge Array",
    hint: "Use three crossover bridges to keep Amber ▲, Teal ●, and Violet ◆ streams cleanly apart.",
    parMoves: 15,
    grid: [
      ".. S2A .. S2T ..",
      "S1V C0 P1 C0 X3A",
      ".. T0 P1 C0 X3T",
      ".. P2 .. P2 ..",
      ".. L0 X3T X0V .."
    ]
  },
  {
    id: "lvl-37",
    chapter: "8. Master Workbench",
    number: 37,
    title: "Relay Corridor",
    hint: "Weave parallel Teal ● trunks across the 5x6 bench and loop Violet ◆ back to Amber ▲.",
    parMoves: 18,
    grid: [
      ".. S2T .. .. S2V ..",
      "S1A C0 P1 I1 C0 X3T",
      ".. T0 I1 I1 C0 X3T",
      ".. P2 .. .. T0 X3V",
      ".. X0V X1A P3 L3 .."
    ]
  },
  {
    id: "lvl-38",
    chapter: "8. Master Workbench",
    number: 38,
    title: "Feedback Knot",
    hint: "Fan Amber ▲ out across twin splitters while Violet ◆ wraps underneath to the West beacon.",
    parMoves: 20,
    grid: [
      ".. S2V .. X2A .. ..",
      "S1A C0 T1 T3 P1 X3T",
      ".. P2 P2 ## S2T ..",
      "X1A L3 T0 P1 C0 X3V",
      ".. .. X0T .. X0T .."
    ]
  },
  {
    id: "lvl-39",
    chapter: "8. Master Workbench",
    number: 39,
    title: "Spectrum Relay",
    hint: "Route Amber ▲ and Teal ● across back-to-back bridges while converting the center drop to Amber.",
    parMoves: 18,
    grid: [
      ".. S2A .. S2V X2V ..",
      "S1T C0 P1 C0 T2 ..",
      ".. T0 P1 C0 C0 X3T",
      ".. P2 ## P2 I0 ..",
      ".. L0 X3T X0A X0V .."
    ]
  },
  {
    id: "lvl-40",
    chapter: "8. Master Workbench",
    number: 40,
    title: "Grand Signal Loom",
    hint: "Final campaign puzzle: weave all four bridges and five prisms to light every beacon without clash.",
    parMoves: 24,
    grid: [
      ".. S2A .. S2T .. ..",
      "S1V C0 P1 C0 T1 X3A",
      ".. T0 P1 C0 C0 X3T",
      ".. L0 L2 P2 P2 ..",
      "X1T P3 L3 X0V L0 X3T"
    ]
  }
];
