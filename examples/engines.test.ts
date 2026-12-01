import { describe, expect, it } from "vitest";
import {
  compareHeatmaps,
  demoBotTimestamps,
  demoHumanTimestamps,
  fingerprintTemporal,
  nightShareOf,
} from "./engines";

describe("fingerprintTemporal", () => {
  it("bot demo covers 67 of 168 cells and raises no structural flag", () => {
    const s = fingerprintTemporal(demoBotTimestamps(90), { timeZone: "UTC" });
    expect(s.totalActions).toBe(90);
    expect(s.occupiedCellRatio).toBe(67 / 168);
    expect(s.flags.map((flag) => flag.id)).toEqual(["neutral"]);
  });

  it("human demo covers 75 of 168 cells and also stays neutral", () => {
    const s = fingerprintTemporal(demoHumanTimestamps(90), { timeZone: "UTC" });
    expect(s.totalActions).toBe(90);
    expect(s.occupiedCellRatio).toBe(75 / 168);
    expect(s.flags.map((flag) => flag.id)).toEqual(["neutral"]);
  });

  it("compareHeatmaps ranks human demo coverage above bot demo", () => {
    const row = compareHeatmaps(
      demoHumanTimestamps(90),
      demoBotTimestamps(90),
      { timeZone: "UTC" }
    );
    expect(row.aMoreCoverage).toBe(true);
    expect(row.occupiedDelta).toBe(8 / 168);
    expect(row.nightShareA).toBeCloseTo(nightShareOf(row.a.grid));
    expect(row.nightShareB).toBeCloseTo(nightShareOf(row.b.grid));
  });
});
