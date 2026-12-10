// @module: signalloom.features.levels.boardEditor
// @purpose: Interactive puzzle board editor model, live circuit validator, deterministic scrambler, and playable compiler.
// @depends-on: signalloom.core.types, signalloom.features.engine.circuit
// @exports: EditorBoard, EditorValidation, createBlankEditorBoard, paintEditorTile, rotateEditorTile, validateEditorBoard, compileEditorToPlayableLevel

import type { ChannelId, Direction, LevelSpec, TileKind, TileState } from "../../core/types";
import { evaluateBoard } from "../engine/circuit";

export interface EditorBoard {
  title: string;
  rows: number;
  cols: number;
  tiles: TileState[];
}

export interface EditorValidation {
  valid: boolean;
  solvedNow: boolean;
  clashCount: number;
  message: string;
}

export function createBlankEditorBoard(
  rows = 4,
  cols = 4,
  title = "Workbench Custom"
): EditorBoard {
  const safeRows = Math.max(4, Math.min(6, Math.floor(rows)));
  const safeCols = Math.max(4, Math.min(6, Math.floor(cols)));
  const tiles: TileState[] = Array.from({ length: safeRows * safeCols }, () => ({
    kind: "empty" as TileKind,
    rotation: 0 as Direction,
    solutionRotation: 0 as Direction,
    locked: false
  }));
  return { title, rows: safeRows, cols: safeCols, tiles };
}

export function paintEditorTile(
  board: EditorBoard,
  index: number,
  kind: TileKind,
  channel: ChannelId = "amber"
): EditorBoard {
  if (index < 0 || index >= board.tiles.length) return board;
  const nextTiles = board.tiles.map((t, i) => {
    if (i !== index) return { ...t };
    const locked = kind === "source" || kind === "target" || kind === "wall" || kind === "cross";
    const base: TileState = {
      kind,
      rotation: 0,
      solutionRotation: 0,
      locked
    };
    if (kind === "source" || kind === "target") {
      base.channel = channel;
    }
    return base;
  });
  return { ...board, tiles: nextTiles };
}

export function rotateEditorTile(board: EditorBoard, index: number): EditorBoard {
  const target = board.tiles[index];
  if (!target || target.kind === "empty" || target.kind === "wall" || target.kind === "cross") {
    return board;
  }
  const nextRot = ((target.rotation + 1) % 4) as Direction;
  const nextTiles = board.tiles.map((t, i) =>
    i === index ? { ...t, rotation: nextRot, solutionRotation: nextRot } : { ...t }
  );
  return { ...board, tiles: nextTiles };
}

export function validateEditorBoard(board: EditorBoard): EditorValidation {
  const sources = board.tiles.filter((t) => t.kind === "source").length;
  const targets = board.tiles.filter((t) => t.kind === "target").length;
  if (sources < 1 || targets < 1) {
    return {
      valid: false,
      solvedNow: false,
      clashCount: 0,
      message: "Place at least one Source transmitter and one Target receiver."
    };
  }
  const evalResult = evaluateBoard(board.rows, board.cols, board.tiles);
  if (evalResult.clashCount > 0) {
    return {
      valid: false,
      solvedNow: false,
      clashCount: evalResult.clashCount,
      message: `Signal clash on ${evalResult.clashCount} tile(s). Separate channels or add bridges.`
    };
  }
  if (!evalResult.solved) {
    return {
      valid: false,
      solvedNow: false,
      clashCount: 0,
      message: `Route signals cleanly (${evalResult.litTargets}/${evalResult.totalTargets} beacons lit) before compiling.`
    };
  }
  return {
    valid: true,
    solvedNow: true,
    clashCount: 0,
    message: `Solved & verified (${evalResult.litTargets}/${evalResult.totalTargets} beacons lit). Ready to play or export.`
  };
}

export function compileEditorToPlayableLevel(board: EditorBoard): LevelSpec {
  const check = validateEditorBoard(board);
  if (!check.valid) {
    throw new Error(check.message);
  }
  let rotatableCount = 0;
  const tiles: TileState[] = board.tiles.map((tile, idx) => {
    const sol = tile.rotation;
    if (tile.locked || tile.kind === "empty" || tile.kind === "wall" || tile.kind === "cross") {
      return { ...tile, solutionRotation: sol };
    }
    rotatableCount += 1;
    const scrambleOffset =
      tile.kind === "straight" ? (idx % 2 === 0 ? 1 : 3) : (((idx % 3) + 1) as Direction);
    const scrambled = ((sol + scrambleOffset) % 4) as Direction;
    return {
      ...tile,
      rotation: scrambled,
      solutionRotation: sol,
      locked: false
    };
  });

  if (rotatableCount > 0 && evaluateBoard(board.rows, board.cols, tiles).solved) {
    const firstRot = tiles.find(
      (t) => !t.locked && t.kind !== "empty" && t.kind !== "wall" && t.kind !== "cross"
    );
    if (firstRot) {
      firstRot.rotation = ((firstRot.rotation + 1) % 4) as Direction;
    }
  }

  const cleanTitle = board.title.trim().slice(0, 60) || "Custom Workbench Board";
  return {
    id: "custom-editor",
    chapter: "Board Editor",
    number: 99,
    title: cleanTitle,
    hint: "Built in SignalLoom Board Editor.",
    rows: board.rows,
    cols: board.cols,
    parMoves: Math.max(2, rotatableCount * 2),
    tiles
  };
}
