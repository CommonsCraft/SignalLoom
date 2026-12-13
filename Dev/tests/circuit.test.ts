// @module: signalloom.tests.circuit
// @purpose: Unit tests verifying 30 levels, Prism Shifters, custom puzzle codec, and progress sanitization.
// @depends-on: vitest, signalloom.features.engine.circuit, signalloom.features.levels.catalog, signalloom.features.levels.customCodec, signalloom.core.storage
// @exports: none

import { describe, expect, it } from "vitest";
import { sanitizeProgress } from "../src/core/storage";
import type { TileState } from "../src/core/types";
import { evaluateBoard, shiftChannel } from "../src/features/engine/circuit";
import { BUILTIN_LEVELS, createDailyLevel } from "../src/features/levels/catalog";
import { parseCustomLevelJson, serializeLevelToJson } from "../src/features/levels/customCodec";

describe("SignalLoom circuit engine, prism shifters & 40-puzzle campaign", () => {
  it("verifies all 40 built-in levels start unsolved, solve cleanly, and have achievable parMoves", () => {
    expect(BUILTIN_LEVELS).toHaveLength(40);

    const problems: string[] = [];
    for (const level of BUILTIN_LEVELS) {
      const initialEval = evaluateBoard(level.rows, level.cols, level.tiles);
      if (initialEval.solved) {
        problems.push(`${level.id}: already solved on start`);
      }

      const solvedTiles = level.tiles.map((t) => ({ ...t, rotation: t.solutionRotation }));
      const solvedEval = evaluateBoard(level.rows, level.cols, solvedTiles);
      if (!solvedEval.solved || solvedEval.clashCount > 0) {
        problems.push(
          `${level.id}: lit=${solvedEval.litTargets}/${solvedEval.totalTargets}, clashes=${solvedEval.clashCount}`
        );
      }

      let minRotations = 0;
      for (const tile of level.tiles) {
        if (tile.locked || tile.kind === "empty" || tile.kind === "wall") continue;
        if (tile.kind === "straight") {
          minRotations += Math.abs(tile.solutionRotation - tile.rotation) % 2;
        } else {
          minRotations += (tile.solutionRotation - tile.rotation + 4) % 4;
        }
      }
      if (level.parMoves < minRotations) {
        problems.push(`${level.id}: parMoves=${level.parMoves} < minRotations=${minRotations}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("enforces directional Prism Shifter cycle and blocks backward output entry", () => {
    expect(shiftChannel("amber")).toBe("teal");
    expect(shiftChannel("teal")).toBe("violet");
    expect(shiftChannel("violet")).toBe("amber");

    const backwardBoard: TileState[] = [
      { kind: "source", rotation: 1, solutionRotation: 1, locked: true, channel: "amber" },
      { kind: "shift", rotation: 3, solutionRotation: 1, locked: false },
      { kind: "target", rotation: 3, solutionRotation: 3, locked: true, channel: "teal" }
    ];
    expect(evaluateBoard(1, 3, backwardBoard).solved).toBe(false);
  });

  it("round-trips and validates custom puzzle JSON payloads", () => {
    const json = serializeLevelToJson(BUILTIN_LEVELS[20]!);
    const parsed = parseCustomLevelJson(json);
    expect(parsed.rows).toBe(BUILTIN_LEVELS[20]!.rows);
    expect(parsed.cols).toBe(BUILTIN_LEVELS[20]!.cols);
    expect(parsed.tiles).toHaveLength(BUILTIN_LEVELS[20]!.tiles.length);

    expect(() => parseCustomLevelJson('{"rows":1,"cols":1,"tiles":[]}')).toThrow();
    expect(() => parseCustomLevelJson('{"rows":2,"cols":2,"tiles":[{},{},{},{}]}')).toThrow();
  });

  it("generates deterministic solvable daily workbench puzzles and sanitizes progress", () => {
    const d1 = createDailyLevel("2026-12-07");
    const d2 = createDailyLevel("2026-12-07");
    expect(d1.tiles).toEqual(d2.tiles);
    const solvedTiles = d1.tiles.map((t) => ({ ...t, rotation: t.solutionRotation }));
    expect(evaluateBoard(d1.rows, d1.cols, solvedTiles).solved).toBe(true);

    const clean = sanitizeProgress({
      completedIds: ["lvl-01", 42, "lvl-01"],
      bestMovesById: { "lvl-01": 4.9, bad: -1 },
      highContrast: 1,
      soundEnabled: true
    });
    expect(clean.completedIds).toEqual(["lvl-01"]);
    expect(clean.bestMovesById).toEqual({ "lvl-01": 4 });
    expect(clean.highContrast).toBe(true);
    expect(clean.soundEnabled).toBe(true);
  });
});
