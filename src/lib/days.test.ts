import { describe, expect, it } from "vitest";

import { addPeriod, nextPeriodEnd, parseDay, todayInQuito } from "@/lib/days";

describe("addPeriod", () => {
  it("adds days, months and years", () => {
    expect(addPeriod("2026-10-12", 30, "day")).toBe("2026-11-11");
    expect(addPeriod("2026-10-12", 1, "month")).toBe("2026-11-12");
    expect(addPeriod("2026-10-12", 2, "year")).toBe("2028-10-12");
  });

  it("stays on the last day of a shorter month", () => {
    expect(addPeriod("2026-01-31", 1, "month")).toBe("2026-02-28");
    expect(addPeriod("2028-02-29", 1, "year")).toBe("2029-02-28");
  });
});

describe("nextPeriodEnd", () => {
  const ends = (starts_on: string, first: string, count: number) => {
    const days = [starts_on, first];
    while (days.length < count) {
      const [from, to] = days.slice(-2);
      days.push(nextPeriodEnd({ starts_on: from!, ends_on: to! }, 1, "month"));
    }
    return days.slice(1);
  };

  it("keeps the day of the month", () => {
    expect(ends("2026-10-12", "2026-11-12", 4)).toEqual([
      "2026-11-12",
      "2026-12-12",
      "2027-01-12",
    ]);
  });

  it("goes back to its day after a shorter month", () => {
    expect(ends("2027-01-31", "2027-02-28", 5)).toEqual([
      "2027-02-28",
      "2027-03-31",
      "2027-04-30",
      "2027-05-31",
    ]);
    expect(ends("2027-01-30", "2027-02-28", 4)).toEqual([
      "2027-02-28",
      "2027-03-30",
      "2027-04-30",
    ]);
    expect(ends("2027-01-28", "2027-02-28", 3)).toEqual([
      "2027-02-28",
      "2027-03-28",
    ]);
  });

  it("adds days and years", () => {
    const current = { starts_on: "2026-10-12", ends_on: "2026-10-19" };
    expect(nextPeriodEnd(current, 7, "day")).toBe("2026-10-26");
    expect(nextPeriodEnd(current, 1, "year")).toBe("2027-10-19");
  });
});

describe("todayInQuito", () => {
  it("is still yesterday in Quito before 05:00 UTC", () => {
    expect(todayInQuito(new Date("2026-10-13T03:00:00Z"))).toBe("2026-10-12");
    expect(todayInQuito(new Date("2026-10-13T06:00:00Z"))).toBe("2026-10-13");
  });
});

describe("parseDay", () => {
  it("reads dates as Excel writes them in Ecuador", () => {
    expect(parseDay("1/10/2026")).toBe("2026-10-01");
    expect(parseDay("2026-10-01")).toBe("2026-10-01");
    expect(parseDay("31/02/2026")).toBeNull();
    expect(parseDay("10/2026")).toBeNull();
  });
});
