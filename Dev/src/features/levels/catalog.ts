// @module: signalloom.features.levels.catalog
// @purpose: Compact ASCII-blueprint level builder (40 handcrafted campaign levels) and deterministic daily puzzle.
// @depends-on: signalloom.core.types, signalloom.features.levels.catalogExtra, signalloom.features.levels.catalogFinale
// @exports: BUILTIN_LEVELS, createDailyLevel, getInitialTilesForLevel

import type { ChannelId, Direction, LevelSpec, TileKind, TileState } from "../../core/types";
import { EXTRA_BLUEPRINTS } from "./catalogExtra";
import { FINALE_BLUEPRINTS } from "./catalogFinale";

interface BlueprintDef {
  id: string;
  chapter: string;
  number: number;
  title: string;
  hint: string;
  parMoves: number;
  grid: readonly string[];
}

function parseToken(token: string, scrambleSeed: number): TileState {
  if (token === "..") {
    return { kind: "empty", rotation: 0, solutionRotation: 0, locked: true };
  }
  if (token === "##") {
    return { kind: "wall", rotation: 0, solutionRotation: 0, locked: true };
  }

  const chMap: Record<string, ChannelId> = { A: "amber", T: "teal", V: "violet" };
  const dir = Number(token[1] ?? "0") as Direction;
  const kindChar = token[0] ?? ".";

  if (kindChar === "S" || kindChar === "X") {
    const ch = chMap[token[2] ?? "A"] ?? "amber";
    return {
      kind: kindChar === "S" ? "source" : "target",
      rotation: dir,
      solutionRotation: dir,
      locked: true,
      channel: ch
    };
  }

  const kindMap: Record<string, TileKind> = {
    I: "straight",
    L: "corner",
    T: "tee",
    C: "cross",
    P: "shift"
  };
  const kind = kindMap[kindChar] ?? "empty";
  const locked = kind === "cross";
  const offset = locked
    ? 0
    : kind === "straight"
      ? ((scrambleSeed % 2 === 0 ? 1 : 3) as Direction)
      : (((scrambleSeed % 3) + 1) as Direction);
  const scrambled = ((dir + offset) % 4) as Direction;

  return {
    kind,
    rotation: scrambled,
    solutionRotation: dir,
    locked
  };
}

function compileBlueprint(bp: BlueprintDef): LevelSpec {
  const rows = bp.grid.length;
  const firstTokens = bp.grid[0]!.trim().split(/\s+/);
  const cols = firstTokens.length;
  const tiles: TileState[] = [];

  bp.grid.forEach((rowStr, rIdx) => {
    const tokens = rowStr.trim().split(/\s+/);
    tokens.forEach((tok, cIdx) => {
      tiles.push(parseToken(tok, bp.number * 7 + rIdx * 3 + cIdx * 5));
    });
  });

  return {
    id: bp.id,
    chapter: bp.chapter,
    number: bp.number,
    title: bp.title,
    hint: bp.hint,
    rows,
    cols,
    parMoves: bp.parMoves,
    tiles
  };
}

const BLUEPRINTS: readonly BlueprintDef[] = [
  {
    id: "lvl-01",
    chapter: "1. Bench Basics",
    number: 1,
    title: "First Spark",
    hint: "Connect the Amber ▲ source across the bench to the Amber target.",
    parMoves: 3,
    grid: [".. .. .. ..", "S1A I1 I1 X3A", ".. .. .. ..", ".. .. .. .."]
  },
  {
    id: "lvl-02",
    chapter: "1. Bench Basics",
    number: 2,
    title: "Corner Turn",
    hint: "Use elbow corners to route the signal down and across.",
    parMoves: 6,
    grid: ["S1A L2 .. ..", ".. I0 .. ..", ".. L0 I1 X3A", ".. .. .. .."]
  },
  {
    id: "lvl-03",
    chapter: "1. Bench Basics",
    number: 3,
    title: "Split Output",
    hint: "One T-splitter powers two Amber beacons at once.",
    parMoves: 5,
    grid: [".. .. X2A ..", "S1A I1 T2 ..", ".. .. L0 X3A", ".. .. .. .."]
  },
  {
    id: "lvl-04",
    chapter: "1. Bench Basics",
    number: 4,
    title: "Around the Pillar",
    hint: "Route around the stone spacer block.",
    parMoves: 11,
    grid: ["S2A .. .. ..", "L0 L2 ## ..", ".. L0 I1 L2", ".. .. .. X0A"]
  },
  {
    id: "lvl-05",
    chapter: "1. Bench Basics",
    number: 5,
    title: "Three-Way Relay",
    hint: "Feed all three Amber targets from a single trunk line.",
    parMoves: 8,
    grid: [".. X2A .. X2A", "S1A T3 I1 T2", ".. .. .. I0", ".. .. .. X0A"]
  },
  {
    id: "lvl-06",
    chapter: "2. Dual Channels",
    number: 6,
    title: "Parallel Rails",
    hint: "Keep Amber ▲ and Teal ● wires separate so they do not clash.",
    parMoves: 6,
    grid: ["S1A I1 I1 X3A", ".. ## ## ..", "S1T I1 I1 X3T", ".. .. .. .."]
  },
  {
    id: "lvl-07",
    chapter: "2. Dual Channels",
    number: 7,
    title: "First Crossover",
    hint: "Bridge tiles carry North-South and East-West signals independently.",
    parMoves: 6,
    grid: [".. S2T .. ..", "S1A C0 I1 X3A", ".. I0 .. ..", ".. X0T .. .."]
  },
  {
    id: "lvl-08",
    chapter: "2. Dual Channels",
    number: 8,
    title: "Twin Elbows",
    hint: "Weave Teal ● across Amber ▲ using the fixed bridge.",
    parMoves: 8,
    grid: ["S2A .. S2T ..", "L0 L2 I0 ..", ".. L0 C0 X3A", ".. .. X0T .."]
  },
  {
    id: "lvl-09",
    chapter: "2. Dual Channels",
    number: 9,
    title: "Double Tap",
    hint: "Split Teal ● to two receivers while Amber ▲ rides over the bridge.",
    parMoves: 9,
    grid: [".. S2A .. ..", "S1T C0 L2 ..", ".. I0 T0 X3T", ".. X0A X0T .."]
  },
  {
    id: "lvl-10",
    chapter: "2. Dual Channels",
    number: 10,
    title: "Clean Switchboard",
    hint: "Every branch must stay isolated by channel.",
    parMoves: 10,
    grid: ["S1A L2 .. X2T ..", ".. I0 S1T T2 ..", ".. L0 I1 C0 X3A", ".. .. .. X0T .."]
  },
  {
    id: "lvl-11",
    chapter: "3. Bridges & Gates",
    number: 11,
    title: "Triple Loom",
    hint: "Route Amber ▲, Teal ●, and Violet ◆ across a 5x4 bench.",
    parMoves: 11,
    grid: ["S1A I1 C0 I1 X3A", ".. ## S2T ## ..", "S1V I1 C0 I1 X3V", ".. .. X0T .. .."]
  },
  {
    id: "lvl-12",
    chapter: "3. Bridges & Gates",
    number: 12,
    title: "Overpass",
    hint: "Route Violet ◆ beneath both bridges without touching Amber ▲.",
    parMoves: 11,
    grid: [".. S2A .. S2T ..", "S1V C0 I1 C0 X3V", ".. I0 .. I0 ..", ".. X0A .. X0T .."]
  },
  {
    id: "lvl-13",
    chapter: "3. Bridges & Gates",
    number: 13,
    title: "Split Bus",
    hint: "Watch which way each T-splitter opens.",
    parMoves: 12,
    grid: [".. X2A .. X2V ..", "S1A T3 I1 C0 X3A", ".. .. S1V T2 ..", ".. .. .. X0V .."]
  },
  {
    id: "lvl-14",
    chapter: "3. Bridges & Gates",
    number: 14,
    title: "Twin Bridges",
    hint: "Keep all three colorblind-coded channels cleanly separated.",
    parMoves: 12,
    grid: ["S1A C0 I1 C0 X3A", ".. S2T ## S2V ..", ".. I0 ## I0 ..", ".. X0T .. X0V .."]
  },
  {
    id: "lvl-15",
    chapter: "3. Bridges & Gates",
    number: 15,
    title: "Corner Cascade",
    hint: "Route diagonally around the central block.",
    parMoves: 13,
    grid: ["S1A L2 .. S2T ..", ".. L0 I1 C0 X3A", "S1V L2 ## I0 ..", ".. X0V .. X0T .."]
  },
  {
    id: "lvl-16",
    chapter: "4. Master Looms",
    number: 16,
    title: "Workshop Grid",
    hint: "Use the twin bridges to fan out Amber ▲ and Teal ●.",
    parMoves: 14,
    grid: [".. S2A .. S2T ..", "S1V C0 I1 C0 X3V", ".. T0 L2 I0 ..", ".. X0A X0A X0T .."]
  },
  {
    id: "lvl-17",
    chapter: "4. Master Looms",
    number: 17,
    title: "Branching Trunk",
    hint: "Two Amber targets and two Teal targets share this board.",
    parMoves: 14,
    grid: ["S1A L2 .. X2T ..", ".. T0 I1 C0 X3A", ".. X0A S1T T3 X3T", ".. .. .. .. .."]
  },
  {
    id: "lvl-18",
    chapter: "4. Master Looms",
    number: 18,
    title: "Violet Loop",
    hint: "Guide Violet ◆ around the perimeter while Teal ● cuts through.",
    parMoves: 15,
    grid: ["S1V I1 C0 I1 L2", ".. ## S2T ## I0", "S1A I1 C0 X3A I0", ".. .. X0T .. X0V"]
  },
  {
    id: "lvl-19",
    chapter: "4. Master Looms",
    number: 19,
    title: "Triple Junction",
    hint: "Balance three splitters across a 5x5 workbench.",
    parMoves: 16,
    grid: [".. S2A .. S2V ..", "S1T C0 I1 C0 X3T", ".. T0 L2 I0 ..", ".. X0A X0A X0V .."]
  },
  {
    id: "lvl-20",
    chapter: "4. Master Looms",
    number: 20,
    title: "Grand Loom",
    hint: "Final bench test: power every beacon cleanly with zero clashes.",
    parMoves: 18,
    grid: ["S1A L2 .. S2V ..", ".. T0 I1 C0 X3A", "S1T C0 L2 T0 X3V", ".. X0A X0T X0V .."]
  }
];

export const BUILTIN_LEVELS: readonly LevelSpec[] = [
  ...BLUEPRINTS,
  ...EXTRA_BLUEPRINTS,
  ...FINALE_BLUEPRINTS
].map(compileBlueprint);

function hashDateSeed(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createDailyLevel(dateKey: string): LevelSpec {
  const seed = hashDateSeed(dateKey);
  const template = BUILTIN_LEVELS[seed % BUILTIN_LEVELS.length]!;
  const tiles = template.tiles.map((tile, idx) => {
    if (tile.locked) {
      return { ...tile };
    }
    const extra = (((seed >> (idx % 12)) % 3) + 1) as Direction;
    return {
      ...tile,
      rotation: ((tile.solutionRotation + extra) % 4) as Direction
    };
  });

  return {
    ...template,
    id: `daily-${dateKey}`,
    chapter: "Daily Workbench",
    number: 0,
    title: `Daily Loom (${dateKey})`,
    tiles
  };
}

export function getInitialTilesForLevel(level: LevelSpec): TileState[] {
  return level.tiles.map((tile) => ({ ...tile }));
}
