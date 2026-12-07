// @module: signalloom.features.engine.circuit
// @purpose: Deterministic signal-routing propagation, crossover bridges, directional prism shifters, and clash checks.
// @depends-on: signalloom.core.types
// @exports: rotateDir, shiftChannel, getTilePortGroups, evaluateBoard

import type {
  BoardEvaluation,
  CellSignalInfo,
  ChannelId,
  Direction,
  TileState
} from "../../core/types";

const DIR_DELTAS: readonly { dr: number; dc: number; opp: Direction }[] = [
  { dr: -1, dc: 0, opp: 2 },
  { dr: 0, dc: 1, opp: 3 },
  { dr: 1, dc: 0, opp: 0 },
  { dr: 0, dc: -1, opp: 1 }
];

export function rotateDir(dir: Direction, steps: number): Direction {
  return ((((dir + steps) % 4) + 4) % 4) as Direction;
}

export function shiftChannel(channel: ChannelId): ChannelId {
  if (channel === "amber") return "teal";
  if (channel === "teal") return "violet";
  return "amber";
}

export function getTilePortGroups(tile: TileState): Direction[][] {
  const r = tile.rotation;
  switch (tile.kind) {
    case "empty":
    case "wall":
      return [];
    case "source":
    case "target":
      return [[r]];
    case "straight":
      return [[r, rotateDir(r, 2)]];
    case "corner":
      return [[r, rotateDir(r, 1)]];
    case "tee":
      return [[r, rotateDir(r, 1), rotateDir(r, 2)]];
    case "cross":
      return [
        [0, 2],
        [1, 3]
      ];
    case "shift":
      return [[rotateDir(r, 2)], [r]];
  }
}

interface QueueNode {
  index: number;
  groupIndex: number;
  channel: ChannelId;
}

export function evaluateBoard(
  rows: number,
  cols: number,
  tiles: readonly TileState[]
): BoardEvaluation {
  const total = rows * cols;
  const groupChannels: Set<ChannelId>[][] = tiles.map((tile) =>
    getTilePortGroups(tile).map(() => new Set<ChannelId>())
  );

  const queue: QueueNode[] = [];
  tiles.forEach((tile, index) => {
    if (tile.kind === "source" && tile.channel && groupChannels[index]?.[0]) {
      groupChannels[index]![0]!.add(tile.channel);
      queue.push({ index, groupIndex: 0, channel: tile.channel });
    }
  });

  while (queue.length > 0) {
    const item = queue.shift()!;
    const tile = tiles[item.index];
    if (!tile) continue;
    const groups = getTilePortGroups(tile);
    const activeGroup = groups[item.groupIndex];
    if (!activeGroup) continue;

    const r = Math.floor(item.index / cols);
    const c = item.index % cols;

    for (const dir of activeGroup) {
      const delta = DIR_DELTAS[dir]!;
      const nr = r + delta.dr;
      const nc = c + delta.dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

      const nIdx = nr * cols + nc;
      const neighbor = tiles[nIdx];
      if (!neighbor) continue;

      const nGroups = getTilePortGroups(neighbor);
      nGroups.forEach((nGroup, nGroupIdx) => {
        if (!nGroup.includes(delta.opp)) return;
        if (neighbor.kind === "shift" && nGroupIdx !== 0) return;

        const set = groupChannels[nIdx]?.[nGroupIdx];
        if (set && !set.has(item.channel)) {
          set.add(item.channel);
          if (neighbor.kind === "shift") {
            const shifted = shiftChannel(item.channel);
            const outSet = groupChannels[nIdx]?.[1];
            if (outSet && !outSet.has(shifted)) {
              outSet.add(shifted);
              queue.push({ index: nIdx, groupIndex: 1, channel: shifted });
            }
          } else {
            queue.push({ index: nIdx, groupIndex: nGroupIdx, channel: item.channel });
          }
        }
      });
    }
  }

  let litTargets = 0;
  let totalTargets = 0;
  let clashCount = 0;
  const cells: CellSignalInfo[] = new Array<CellSignalInfo>(total);

  for (let i = 0; i < total; i++) {
    const tile = tiles[i]!;
    const groups = groupChannels[i] ?? [];
    const clashed = groups.some((set) => set.size > 1);
    if (clashed) clashCount += 1;

    const splitChannels = tile.kind === "cross" || tile.kind === "shift";
    const nsChannels = Array.from(groups[0] ?? []);
    const ewChannels = splitChannels ? Array.from(groups[1] ?? []) : [];
    const powered = groups.some((set) => set.size > 0);

    if (tile.kind === "target") {
      totalTargets += 1;
      const g0 = groups[0];
      if (tile.channel && g0 && g0.size === 1 && g0.has(tile.channel) && !clashed) {
        litTargets += 1;
      }
    }
    cells[i] = { nsChannels, ewChannels, clashed, powered };
  }

  return {
    cells,
    litTargets,
    totalTargets,
    clashCount,
    solved: totalTargets > 0 && litTargets === totalTargets && clashCount === 0
  };
}
