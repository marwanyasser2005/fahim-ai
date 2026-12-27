import { describe, it, expect } from "vitest";
import { buildPlan } from "../src/lib/examPlan";
describe("exam schedule", () => {
  it("groups topics without dropping any and reserves a recall day", () => {
    const days = buildPlan("A\nB\n C\nA\nD", "2027-01-02", 40, "2026-12-30");
    expect(days.map((d) => d.date)).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
    ]);
    expect(days.flatMap((d) => d.topics)).toEqual(["A", "B", "C", "D"]);
    expect(days.at(-1)?.review).toBe(true);
  });
  it("keeps a one-day plan on the day before the exam", () => {
    expect(buildPlan("A\nB", "2028-03-01", 20, "2028-02-29")).toEqual([
      { date: "2028-02-29", topics: ["A", "B"], minutes: 20, review: false },
    ]);
  });
  it.each(["2025-01-01", "2027-01-01", "2029-01-01", ""])(
    "rejects unsuitable dates %s",
    (exam) => {
      expect(buildPlan("A", exam, 45, "2027-01-01")).toEqual([]);
    },
  );
  it("ignores empty input and invalid budgets", () => {
    expect(buildPlan("  ", "2027-02-01", 40, "2027-01-01")).toEqual([]);
    expect(buildPlan("A", "2027-02-01", 0, "2027-01-01")).toEqual([]);
  });
});
