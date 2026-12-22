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
    frequencyType: "everyXDays",
    everyXDaysValue: 2,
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
    title: "Every X days habit",
    description: null,
    color: "#22d3ee",
    habitOptions: makeOptions(),
    completed: true,
    latestMark: atNoon(2026, 11, 2),
    prevLatestMark: atNoon(2026, 11, 1),
    streak: 5,
    bestStreak: 7,
    createdAt: atNoon(2026, 10, 1),
    habitHistory: {},
    ...overrides,
});

describe("dayReroll every X days", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        fakeDb.reset();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("does not reset when opening on the expected day before logging", async () => {
        vi.setSystemTime(atNoon(2026, 11, 4));

        const lastMonday = atNoon(2026, 11, 2);
        fakeDb.reset([
            makeRow({
                latestMark: lastMonday,
                habitHistory: { "2026-11-02": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(false);
        expect(fakeDb.updates[0]!.values.streak).toBe(2);
    });

    it("does not reset while opening on a rest day", async () => {
        vi.setSystemTime(atNoon(2026, 11, 3));

        const lastMonday = atNoon(2026, 11, 2);
        fakeDb.reset([
            makeRow({
                latestMark: lastMonday,
                habitHistory: { "2026-11-02": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(false);
        expect(fakeDb.updates[0]!.values.streak).toBe(2);
    });

    it("resets after the expected day is missed", async () => {
        vi.setSystemTime(atNoon(2026, 11, 5));

        const lastMonday = atNoon(2026, 11, 2);
        fakeDb.reset([
            makeRow({
                latestMark: lastMonday,
                habitHistory: { "2026-11-02": true },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(true);
    });

    it("keeps the shifted schedule after an extra mark", async () => {
        vi.setSystemTime(atNoon(2026, 11, 5));

        const lastTuesday = atNoon(2026, 11, 3);
        fakeDb.reset([
            makeRow({
                latestMark: lastTuesday,
                habitHistory: {
                    "2026-11-02": true,
                    "2026-11-03": true,
                },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates.some((update) => update.values.streak === 0)).toBe(false);
        expect(fakeDb.updates[0]!.values.streak).toBe(3);
    });
});
