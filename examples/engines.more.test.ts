import { describe, expect, it } from "vitest";
import {
  buildHeatmapGrid,
  compareHeatmaps,
  demoBotTimestamps,
  demoHumanTimestamps,
  emptyGrid,
  fingerprintTemporal,
  localDowAndHour,
  nightShareOf,
  summarizeGrid,
} from "./engines";

const MON_2024_01_01_UTC = 1_704_067_200; // Monday 2024-01-01 00:00 UTC

describe("localDowAndHour", () => {
  it("maps Monday midnight UTC to dow 1, hour 0", () => {
    expect(localDowAndHour(MON_2024_01_01_UTC, "UTC")).toEqual({ dow: 1, hour: 0 });
  });

  it("hour 23 stays 23 and never becomes 24", () => {
    expect(localDowAndHour(MON_2024_01_01_UTC + 23 * 3600, "UTC")).toEqual({ dow: 1, hour: 23 });
  });

  it("shifts day and hour into the requested timezone", () => {
    // 00:00 UTC Monday is 16:00 Sunday in Los Angeles (UTC-8 in January).
    expect(localDowAndHour(MON_2024_01_01_UTC, "America/Los_Angeles")).toEqual({ dow: 0, hour: 16 });
    // and 09:00 Monday in Tokyo (UTC+9).
    expect(localDowAndHour(MON_2024_01_01_UTC, "Asia/Tokyo")).toEqual({ dow: 1, hour: 9 });
  });
});

describe("buildHeatmapGrid", () => {
  it("counts repeated timestamps in the same cell", () => {
    const grid = buildHeatmapGrid([MON_2024_01_01_UTC, MON_2024_01_01_UTC + 60], { timeZone: "UTC" });
    expect(grid[1][0]).toBe(2);
    expect(grid.flat().reduce((a, b) => a + b, 0)).toBe(2);
  });

  it("returns a 7 by 24 grid of zeros for no timestamps", () => {
    const grid = buildHeatmapGrid([]);
    expect(grid).toHaveLength(7);
    expect(grid.every((row) => row.length === 24 && row.every((v) => v === 0))).toBe(true);
  });
});

describe("nightShareOf", () => {
  it("is 0 for an empty grid, not NaN", () => {
    expect(nightShareOf(emptyGrid())).toBe(0);
  });

  it("counts hours 00 to 05 as night and hour 06 as day", () => {
    const g = emptyGrid();
    g[0][5] = 1;
    g[0][6] = 1;
    g[3][0] = 2;
    expect(nightShareOf(g)).toBeCloseTo(3 / 4, 12);
  });
});

describe("summarizeGrid", () => {
  it("empty input gives zero totals and a small-sample warning", () => {
    const s = fingerprintTemporal([]);
    expect(s.totalActions).toBe(0);
    expect(s.maxCell).toBe(0);
    expect(s.occupiedCellRatio).toBe(0);
    expect(s.evenness).toBe(0);
    expect(s.flags.map((f) => f.id)).toEqual(["small-sample"]);
  });

  it("evenness is 0 with a single occupied cell and 1 when occupied cells are equal", () => {
    const one = emptyGrid();
    one[2][12] = 4;
    expect(summarizeGrid(one).evenness).toBe(0);
    const equal = emptyGrid();
    equal[2][12] = 3;
    equal[4][8] = 3;
    equal[6][20] = 3;
    expect(summarizeGrid(equal).evenness).toBe(1);
    expect(summarizeGrid(equal).maxCell).toBe(3);
  });

  it("small-sample warning applies below 20 actions", () => {
    const ts = Array.from({ length: 19 }, (_, i) => MON_2024_01_01_UTC + i * 3600);
    expect(fingerprintTemporal(ts).flags.map((f) => f.id)).toContain("small-sample");
    const ts20 = Array.from({ length: 20 }, (_, i) => MON_2024_01_01_UTC + i * 3600);
    expect(fingerprintTemporal(ts20).flags.map((f) => f.id)).not.toContain("small-sample");
  });

  it("flags quiet nights when 30+ actions avoid hours 00 to 05", () => {
    // Daytime only: 09:00 to 17:00 UTC on consecutive days.
    const ts: number[] = [];
    for (let d = 0; d < 5; d++) {
      for (let h = 9; h < 17; h++) ts.push(MON_2024_01_01_UTC + d * 86400 + h * 3600);
    }
    const s = fingerprintTemporal(ts, { timeZone: "UTC" });
    expect(s.totalActions).toBe(40);
    expect(nightShareOf(s.grid)).toBe(0);
    expect(s.flags.map((f) => f.id)).toContain("quiet-nights");
  });

  it("flags night-heavy activity when most actions fall in hours 00 to 05", () => {
    const ts: number[] = [];
    for (let d = 0; d < 10; d++) {
      for (let h = 0; h < 5; h++) ts.push(MON_2024_01_01_UTC + d * 86400 + h * 3600);
    }
    const s = fingerprintTemporal(ts, { timeZone: "UTC" });
    expect(nightShareOf(s.grid)).toBe(1);
    expect(s.flags.map((f) => f.id)).toContain("night-heavy");
  });
});

describe("compareHeatmaps", () => {
  it("reports zero delta for identical series", () => {
    const c = compareHeatmaps(demoBotTimestamps(90), demoBotTimestamps(90), { timeZone: "UTC" });
    expect(c.occupiedDelta).toBe(0);
    expect(c.aMoreCoverage).toBe(false);
  });

  it("timezone changes which cells are occupied", () => {
    const utc = fingerprintTemporal(demoHumanTimestamps(90), { timeZone: "UTC" });
    const tokyo = fingerprintTemporal(demoHumanTimestamps(90), { timeZone: "Asia/Tokyo" });
    expect(tokyo.totalActions).toBe(utc.totalActions);
    expect(tokyo.grid).not.toEqual(utc.grid);
  });
});
