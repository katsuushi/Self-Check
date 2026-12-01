import { describe, expect, it } from "vitest";
import { migrateHabitOptions } from "./habitOptions";

describe("migrateHabitOptions", () => {
    it("fills in missing frequency fields with defaults", () => {
        expect(migrateHabitOptions({ type: "measurable", targetGoal: 10 })).toEqual({
            type: "measurable",
            targetGoal: 10,
            frequencyType: "everyday",
            frequencyAmount: 1,
            logDays: [],
        });
    });

    it("normalizes numeric strings and filters invalid weekdays", () => {
        expect(migrateHabitOptions({
            type: "measurable",
            targetGoal: "10",
            frequencyType: "specificDays",
            frequencyAmount: "3",
            logDays: [1, 1, 7, -1, 0, 6],
        })).toEqual({
            type: "measurable",
            targetGoal: 10,
            frequencyType: "specificDays",
            frequencyAmount: 3,
            logDays: [1, 0, 6],
        });
    });

    it("falls back to defaults for invalid values", () => {
        expect(migrateHabitOptions({
            type: "not-a-type",
            targetGoal: "not-a-number",
            frequencyType: "not-a-frequency",
            frequencyAmount: 0,
            logDays: "not-an-array",
        })).toEqual({
            type: "yesNo",
            targetGoal: 0,
            frequencyType: "everyday",
            frequencyAmount: 1,
            logDays: [],
        });
    });
});
