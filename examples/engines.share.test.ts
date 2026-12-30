import { describe, expect, it } from "vitest";
import { emptyGrid, summarizeGrid } from "./engines";

function nightAndDay(night: number, day: number) {
  const grid = emptyGrid();
  grid[0][0] = night;
  grid[0][6] = day;
  return summarizeGrid(grid);
}

function occupy(cells: number) {
  const grid = emptyGrid();
  let left = cells;
  for (let d = 0; d < 7 && left > 0; d++) {
    for (let h = 0; h < 24 && left > 0; h++) {
      grid[d][h] = 1;
      left -= 1;
    }
  }
  return summarizeGrid(grid);
}

describe("night share and coverage use a strict comparison", () => {
  it("does not flag 0.45 or 0.08, and 92 cells are not flat", () => {
    expect(nightAndDay(29, 0).flags.map((f) => f.id)).toEqual(["neutral"]);
    expect(nightAndDay(30, 0).flags.map((f) => f.id)).toContain("night-heavy");
    expect(nightAndDay(18, 22).flags.map((f) => f.id)).not.toContain("night-heavy");
    expect(nightAndDay(19, 21).flags.map((f) => f.id)).toContain("night-heavy");
    expect(nightAndDay(4, 46).flags.map((f) => f.id)).not.toContain("quiet-nights");
    expect(nightAndDay(3, 47).flags.map((f) => f.id)).toContain("quiet-nights");
    expect(occupy(92).flags.map((f) => f.id)).not.toContain("flat-coverage");
    expect(occupy(93).flags.map((f) => f.id)).toContain("flat-coverage");
  });
});
