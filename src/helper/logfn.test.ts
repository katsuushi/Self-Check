import { describe, expect, it } from "vitest";
import { calculateInterval, todayNeedsLogging } from "./logfn";
import type { HabitOptions } from "@/types";

const makeOptions = (overrides: Partial<HabitOptions> = {}): HabitOptions => ({
    type: "yesNo",
    targetGoal: 0,
    frequencyType: "everyday",
    everyXDaysValue: 0,
    logDays: [],
    streakCalculationType: "phantom",
    overviewStatVisibility: {
        streak: true,
        bestStreak: true,
        total: true,
        createdAt: true,
    },
    primaryStats: ["streak"],
    ...overrides,
});

describe("calculateInterval", () => {
    it("returns 4 for a Mon-Fri habit when the latest log is Friday", () => {
        const options = makeOptions({
            frequencyType: "specificDays",
            logDays: [1, 2, 3, 4, 5],
        });

        const history = {
            "2026-11-06": true,
        };

        expect(calculateInterval(options, history)).toBe(4);
    });

    it("returns everyXDaysValue plus one for every-X-days habits", () => {
        const options = makeOptions({
            frequencyType: "everyXDays",
            everyXDaysValue: 3,
        });

        expect(calculateInterval(options, {})).toBe(4);
    });
});

describe("todayNeedsLogging", () => {
    it("only requires logging on selected weekdays for specific-day habits", () => {
        const options = makeOptions({
            frequencyType: "specificDays",
            logDays: [1, 2, 3, 4, 5],
        });

        expect(todayNeedsLogging(options, "2026-11-04")).toBe(true);
        expect(todayNeedsLogging(options, "2026-11-07")).toBe(false);
    });

    it("requires logging only on required days for every-X-days habits", () => {
        const options = makeOptions({
            frequencyType: "everyXDays",
            everyXDaysValue: 2,
        });
        const requiredDays = ["2026-11-02", "2026-11-04"];

        expect(todayNeedsLogging(options, "2026-11-04", requiredDays)).toBe(true);
        expect(todayNeedsLogging(options, "2026-11-03", requiredDays)).toBe(false);
    });

    it("requires logging every day for everyday habits", () => {
        expect(todayNeedsLogging(makeOptions(), "2026-11-04")).toBe(true);
    });
});
