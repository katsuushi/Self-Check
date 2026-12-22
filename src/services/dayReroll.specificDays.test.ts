import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeDb } from "@/test/fakeDb";
import { dayReroll } from "./dayReroll";
import type { HabitOptions } from "@/types";

vi.mock("@/db/client", async () => {
    const { fakeDb } = await import("@/test/fakeDb");
    return { db: fakeDb, HabitTx: {} };
});

const atNoon = (year: number, month: number, day: number) =>
    new Date(year, month - 1, day, 12);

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

const makeRow = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
    id: 1,
    title: "Specific days habit",
    description: null,
    color: "#22d3ee",
    habitOptions: makeOptions(),
    completed: true,
    latestMark: atNoon(2026, 11, 4),
    prevLatestMark: atNoon(2026, 11, 3),
    streak: 5,
    bestStreak: 7,
    createdAt: atNoon(2026, 10, 1),
    habitHistory: {},
    ...overrides,
});

describe("dayReroll specific days", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        fakeDb.reset();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("does not reset a Mon/Wed streak when opening on Wednesday before logging", async () => {
        vi.setSystemTime(atNoon(2026, 11, 4));

        const lastMonday = atNoon(2026, 11, 2);
        fakeDb.reset([
            makeRow({
                habitOptions: makeOptions({ frequencyType: "specificDays", logDays: [1, 3] }),
                latestMark: lastMonday,
                habitHistory: { "2026-11-02": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(false);
    });

    it("resets a Mon/Wed streak when Wednesday was missed and the app opens Thursday", async () => {
        vi.setSystemTime(atNoon(2026, 11, 5));

        const lastMonday = atNoon(2026, 11, 2);
        fakeDb.reset([
            makeRow({
                habitOptions: makeOptions({ frequencyType: "specificDays", logDays: [1, 3] }),
                latestMark: lastMonday,
                habitHistory: { "2026-11-02": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(true);
    });

    it("does not reset a Monday-only streak when opening on the next Monday", async () => {
        vi.setSystemTime(atNoon(2026, 11, 9));

        const lastMonday = atNoon(2026, 11, 2);
        fakeDb.reset([
            makeRow({
                habitOptions: makeOptions({ frequencyType: "specificDays", logDays: [1] }),
                latestMark: lastMonday,
                habitHistory: { "2026-11-02": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(false);
    });

    it("does not reset a Mon-Fri streak when opening on Monday after the weekend", async () => {
        vi.setSystemTime(atNoon(2026, 11, 2));

        const lastFriday = atNoon(2026, 10, 30);
        fakeDb.reset([
            makeRow({
                habitOptions: makeOptions({
                    frequencyType: "specificDays",
                    logDays: [1, 2, 3, 4, 5],
                }),
                latestMark: lastFriday,
                habitHistory: { "2026-10-30": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(false);
    });

    it("resets an everyday streak when the last mark is two days old", async () => {
        vi.setSystemTime(atNoon(2026, 11, 5));

        const lastTuesday = atNoon(2026, 11, 3);
        fakeDb.reset([
            makeRow({
                latestMark: lastTuesday,
                habitHistory: { "2026-11-03": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(true);
    });

    it("does not reset a Mon-Fri streak when the app is not opened across the weekend", async () => {
        vi.setSystemTime(atNoon(2026, 11, 9));

        const lastFriday = atNoon(2026, 11, 6);
        fakeDb.reset([
            makeRow({
                habitOptions: makeOptions({
                    frequencyType: "specificDays",
                    logDays: [1, 2, 3, 4, 5],
                }),
                latestMark: lastFriday,
                habitHistory: { "2026-11-06": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(false);
    });
});
