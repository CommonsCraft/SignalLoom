// @module: signalloom.features.levels.catalogExtra
// @purpose: Chapters 5-6 blueprints (Levels 21-30) showcasing directional Prism Shifter tiles.
// @depends-on: none
// @exports: EXTRA_BLUEPRINTS

export interface ExtraBlueprintDef {
  id: string;
  chapter: string;
  number: number;
  title: string;
  hint: string;
  parMoves: number;
  grid: readonly string[];
}

export const EXTRA_BLUEPRINTS: readonly ExtraBlueprintDef[] = [
  {
    id: "lvl-21",
    chapter: "5. Prism Shifters",
    number: 21,
    title: "First Prism",
    hint: "Directional prism shifters cycle incoming signals: Amber -> Teal -> Violet -> Amber.",
    parMoves: 3,
    grid: [".. .. .. ..", "S1A P1 I1 X3T", ".. .. .. ..", ".. .. .. .."]
  },
  {
    id: "lvl-22",
    chapter: "5. Prism Shifters",
    number: 22,
    title: "Double Shift",
    hint: "Chain two prisms in sequence to shift Amber ▲ twice into Violet ◆.",
    parMoves: 4,
    grid: [".. .. .. ..", "S1A P1 P1 X3V", ".. .. .. ..", ".. .. .. .."]
  },
  {
    id: "lvl-23",
    chapter: "5. Prism Shifters",
    number: 23,
    title: "Loop Return",
    hint: "Cycle Violet ◆ around the corner back through Amber ▲ into Teal ●.",
    parMoves: 11,
    grid: ["S1V P1 L2 ..", ".. .. P2 ..", ".. .. L0 X3T", ".. .. .. .."]
  },
  {
    id: "lvl-24",
    chapter: "5. Prism Shifters",
    number: 24,
    title: "Split Spectrum",
    hint: "Branch Amber ▲ straight to one beacon and shift the other side into Teal ●.",
    parMoves: 4,
    grid: [".. X2A .. ..", "S1A T3 P1 X3T", ".. .. .. ..", ".. .. .. .."]
  },
  {
    id: "lvl-25",
    chapter: "5. Prism Shifters",
    number: 25,
    title: "Twin Converters",
    hint: "Point both prism arrows cleanly toward their Teal ● targets.",
    parMoves: 7,
    grid: [".. X2T .. ..", ".. P0 .. ..", "S1A T3 P1 X3T", ".. .. .. .."]
  },
  {
    id: "lvl-26",
    chapter: "6. Grand Circuits",
    number: 26,
    title: "Cross-Spectrum",
    hint: "Pass Teal ● and Amber ▲ across the bridge before shifting each branch.",
    parMoves: 7,
    grid: [".. S2T .. .. ..", "S1A C0 P1 I1 X3T", ".. P2 .. .. ..", ".. X0V .. .. .."]
  },
  {
    id: "lvl-27",
    chapter: "6. Grand Circuits",
    number: 27,
    title: "Three-Tone Trunk",
    hint: "One Amber ▲ source feeds Amber, Teal, and Violet targets along one trunk.",
    parMoves: 9,
    grid: [".. X2A .. X2T ..", "S1A T3 P1 T2 ..", ".. .. .. P2 ..", ".. .. .. X0V .."]
  },
  {
    id: "lvl-28",
    chapter: "6. Grand Circuits",
    number: 28,
    title: "Harmonic Matrix",
    hint: "Rotate every shifter so all three channels trade colors cleanly across two bridges.",
    parMoves: 9,
    grid: [".. S2A .. S2V ..", "S1T C0 P1 C0 X3V", ".. P2 .. P2 ..", ".. X0T .. X0A .."]
  },
  {
    id: "lvl-29",
    chapter: "6. Grand Circuits",
    number: 29,
    title: "Prism Courtyard",
    hint: "Thread Amber ▲ across the courtyard while Violet ◆ splits at the base.",
    parMoves: 10,
    grid: [".. .. S2V .. ..", "S1A P1 C0 P1 X3V", ".. ## P2 ## ..", ".. X1A T3 I1 X3A"]
  },
  {
    id: "lvl-30",
    chapter: "6. Grand Circuits",
    number: 30,
    title: "Master Prism Loom",
    hint: "Final workshop test: align three prisms and twin splitters to power four beacons.",
    parMoves: 12,
    grid: [".. S2T .. S2A ..", "S1V C0 P1 C0 X3A", ".. P2 .. P2 ..", "X1V T3 X3V L0 X3T"]
  }
];
