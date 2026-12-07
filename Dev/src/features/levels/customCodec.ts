// @module: signalloom.features.levels.customCodec
// @purpose: Portable JSON export and strict validator for community-shared SignalLoom puzzles.
// @depends-on: signalloom.core.types
// @exports: serializeLevelToJson, parseCustomLevelJson

import type { ChannelId, Direction, LevelSpec, TileKind, TileState } from "../../core/types";

const VALID_KINDS = new Set<TileKind>([
  "empty",
  "wall",
  "source",
  "target",
  "straight",
  "corner",
  "tee",
  "cross",
  "shift"
]);

const VALID_CHANNELS = new Set<ChannelId>(["amber", "teal", "violet"]);

function validateTile(raw: unknown, idx: number): TileState {
  const rec = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : null;
  if (!rec) throw new Error(`Tile ${idx + 1} must be an object.`);

  const kind = rec["kind"];
  if (typeof kind !== "string" || !VALID_KINDS.has(kind as TileKind)) {
    throw new Error(`Tile ${idx + 1} has invalid kind.`);
  }
  const rot = rec["rotation"];
  const sol = rec["solutionRotation"];
  if (
    typeof rot !== "number" ||
    !Number.isInteger(rot) ||
    rot < 0 ||
    rot > 3 ||
    typeof sol !== "number" ||
    !Number.isInteger(sol) ||
    sol < 0 ||
    sol > 3
  ) {
    throw new Error(`Tile ${idx + 1} rotations must be integers 0..3.`);
  }

  const tile: TileState = {
    kind: kind as TileKind,
    rotation: rot as Direction,
    solutionRotation: sol as Direction,
    locked: Boolean(rec["locked"])
  };

  if (kind === "source" || kind === "target") {
    const ch = rec["channel"];
    if (typeof ch !== "string" || !VALID_CHANNELS.has(ch as ChannelId)) {
      throw new Error(`Tile ${idx + 1} requires channel amber, teal, or violet.`);
    }
    tile.channel = ch as ChannelId;
  }
  return tile;
}

export function serializeLevelToJson(level: LevelSpec): string {
  return JSON.stringify(
    {
      schemaVersion: 1,
      id: level.id,
      title: level.title,
      hint: level.hint,
      rows: level.rows,
      cols: level.cols,
      parMoves: level.parMoves,
      tiles: level.tiles
    },
    null,
    2
  );
}

export function parseCustomLevelJson(raw: string): LevelSpec {
  const parsed: unknown = JSON.parse(raw);
  const obj =
    typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : null;
  if (!obj) throw new Error("Custom puzzle JSON must be an object.");

  const rows = Number(obj["rows"]);
  const cols = Number(obj["cols"]);
  if (
    !Number.isInteger(rows) ||
    !Number.isInteger(cols) ||
    rows < 2 ||
    rows > 8 ||
    cols < 2 ||
    cols > 8
  ) {
    throw new Error("Puzzle rows and cols must be integers between 2 and 8.");
  }
  const rawTiles = obj["tiles"];
  if (!Array.isArray(rawTiles) || rawTiles.length !== rows * cols) {
    throw new Error(`tiles array length must equal rows * cols (${rows * cols}).`);
  }

  const tiles = rawTiles.map((item, idx) => validateTile(item, idx));
  const hasSource = tiles.some((t) => t.kind === "source");
  const hasTarget = tiles.some((t) => t.kind === "target");
  if (!hasSource || !hasTarget) {
    throw new Error("Custom puzzle must include at least one source and one target.");
  }

  const title =
    typeof obj["title"] === "string" && obj["title"].trim()
      ? obj["title"].trim().slice(0, 60)
      : "Custom Workbench Puzzle";
  const hint =
    typeof obj["hint"] === "string" && obj["hint"].trim()
      ? obj["hint"].trim().slice(0, 140)
      : "Custom imported SignalLoom board.";
  const parRaw = Number(obj["parMoves"]);
  const parMoves = Number.isInteger(parRaw) && parRaw > 0 ? parRaw : 10;

  return {
    id: "custom-imported",
    chapter: "Custom Workbench",
    number: 99,
    title,
    hint,
    rows,
    cols,
    parMoves,
    tiles
  };
}
