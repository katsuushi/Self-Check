import { describe, expect, it } from "vitest";
import { calculateInterval } from "./logfn";
import type { HabitOptions } from "@/types";

const makeOptions = (overrides: Partial<HabitOptions> = {}): HabitOptions => ({
    type: "yesNo",
    targetGoal: 0,
    frequencyType: "everyday",
    everyXDaysValue: 0,
    logDays: [],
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
