import { describe, expect, it } from "vitest";
import { migrateHabitOptions } from "./habitOptions";

describe("migrateHabitOptions", () => {
    it("fills in missing frequency fields with defaults", () => {
        expect(migrateHabitOptions({ type: "measurable", targetGoal: 10 })).toEqual({
            type: "measurable",
            targetGoal: 10,
            frequencyType: "everyday",
            everyXDaysValue: 1,
            logDays: [],
            streakCalculationType: "phantom",
            overviewStatVisibility: {
                streak: true,
                bestStreak: true,
                total: true,
                createdAt: true,
            },
            primaryStats: ["streak"],
        });
    });

    it("normalizes numeric strings and filters invalid weekdays", () => {
        expect(migrateHabitOptions({
            type: "measurable",
            targetGoal: "10",
            frequencyType: "specificDays",
            everyXDaysValue: "3",
            logDays: [1, 1, 7, -1, 0, 6],
        })).toEqual({
            type: "measurable",
            targetGoal: 10,
            frequencyType: "specificDays",
            everyXDaysValue: 3,
            logDays: [1, 0, 6],
            streakCalculationType: "phantom",
            overviewStatVisibility: {
                streak: true,
                bestStreak: true,
                total: true,
                createdAt: true,
            },
            primaryStats: ["streak"],
        });
    });

    it("preserves valid primary stats, including an empty array", () => {
        expect(migrateHabitOptions({
            type: "yesNo",
            targetGoal: 0,
            primaryStats: ["bestStreak", "total"],
        }).primaryStats).toEqual(["bestStreak", "total"]);

        expect(migrateHabitOptions({
            type: "yesNo",
            targetGoal: 0,
            primaryStats: [],
        }).primaryStats).toEqual([]);
    });

    it("defaults invalid primary stats to streak", () => {
        expect(migrateHabitOptions({
            type: "yesNo",
            targetGoal: 0,
            primaryStats: ["streak", "invalid"],
        }).primaryStats).toEqual(["streak"]);
    });

    it("defaults missing streak calculation to phantom", () => {
        expect(migrateHabitOptions({
            type: "yesNo",
            targetGoal: 0,
        }).streakCalculationType).toBe("phantom");
    });

    it("preserves only marked streak calculation", () => {
        expect(migrateHabitOptions({
            type: "yesNo",
            targetGoal: 0,
            streakCalculationType: "onlyMarked",
        }).streakCalculationType).toBe("onlyMarked");
    });

    it("falls back to defaults for invalid values", () => {
        expect(migrateHabitOptions({
            type: "not-a-type",
            targetGoal: "not-a-number",
            frequencyType: "not-a-frequency",
            everyXDaysValue: 0,
            logDays: "not-an-array",
        })).toEqual({
            type: "yesNo",
            targetGoal: 0,
            frequencyType: "everyday",
            everyXDaysValue: 1,
            logDays: [],
            streakCalculationType: "phantom",
            overviewStatVisibility: {
                streak: true,
                bestStreak: true,
                total: true,
                createdAt: true,
            },
            primaryStats: ["streak"],
        });
    });
});
