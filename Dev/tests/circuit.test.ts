// @module: signalloom.tests.circuit
// @purpose: Unit tests verifying signal propagation, crossover isolation, clashes, and daily seeds.
// @depends-on: vitest, signalloom.features.engine.circuit, signalloom.features.levels.catalog, signalloom.core.storage
// @exports: none

import { describe, expect, it } from "vitest";
import { sanitizeProgress } from "../src/core/storage";
import { evaluateBoard } from "../src/features/engine/circuit";
import { BUILTIN_LEVELS, createDailyLevel } from "../src/features/levels/catalog";

describe("SignalLoom circuit engine & levels", () => {
  it("verifies every built-in level starts unsolved and solves cleanly at solutionRotation", () => {
    expect(BUILTIN_LEVELS).toHaveLength(20);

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
    }
    expect(problems).toEqual([]);
  });

  it("generates deterministic solvable daily workbench puzzles", () => {
    const d1 = createDailyLevel("2026-12-04");
    const d2 = createDailyLevel("2026-12-04");
    expect(d1.tiles).toEqual(d2.tiles);

    const solvedTiles = d1.tiles.map((t) => ({ ...t, rotation: t.solutionRotation }));
    expect(evaluateBoard(d1.rows, d1.cols, solvedTiles).solved).toBe(true);
  });

  it("sanitizes corrupted progress payloads safely", () => {
    const clean = sanitizeProgress({
      completedIds: ["lvl-01", 42, "lvl-01"],
      bestMovesById: { "lvl-01": 4.9, bad: -1 },
      highContrast: 1
    });
    expect(clean.completedIds).toEqual(["lvl-01"]);
    expect(clean.bestMovesById).toEqual({ "lvl-01": 4 });
    expect(clean.highContrast).toBe(true);
  });
});
