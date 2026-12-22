import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeDb } from "@/test/fakeDb";
import { dayReroll } from "./dayReroll";
import { localISODate } from "@/helper/helperfn";

vi.mock("@/db/client", async () => {
    const { fakeDb } = await import("@/test/fakeDb");
    return { db: fakeDb, HabitTx: {} };
});

const NOW = new Date(2026, 10, 5, 12, 0, 0);
const CREATED_AT = new Date(Date.UTC(2026, 10, 1, 12, 0, 0));

const makeRow = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
    id: 1,
    title: "Test habit",
    description: null,
    color: "#22d3ee",
    habitOptions: {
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
    },
    completed: true,
    latestMark: new Date(2026, 10, 4, 12),
    prevLatestMark: new Date(2026, 10, 3, 12),
    streak: 5,
    bestStreak: 7,
    createdAt: CREATED_AT,
    habitHistory: {},
    ...overrides,
});

describe("dayReroll", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(NOW);
        fakeDb.reset();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("resets completion but keeps the streak when the last mark was yesterday", async () => {
        const latestMark = new Date(2026, 10, 4, 12);
        const streak = 3
        const bestStreak = 3
        fakeDb.reset([
            makeRow({
                latestMark,
                streak: streak,
                bestStreak: bestStreak,
                habitHistory: {
                    "2026-11-02": true,
                    "2026-11-03": true,
                    "2026-11-04": true,
                },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.transactionCommitted).toBe(true);
        expect(fakeDb.transactionRolledBack).toBe(false);
        expect(fakeDb.nestedTransactionRolledBack).toBe(false);
        expect(fakeDb.updates).toHaveLength(1);

        const update = fakeDb.updates[0]!;
        expect(update.whereCalled).toBe(true);
        expect(update.whereArg).toBeDefined();
        expect(update.values).toEqual({
            streak: streak,
            bestStreak: bestStreak,
            completed: false,
            prevLatestMark: latestMark,
        });
    });

    it("resets the streak when the last mark is at least two days old", async () => {
        const latestMark = new Date(2026, 10, 3, 12);
        const today = new Date(localISODate())
        fakeDb.reset([makeRow({ latestMark })]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.transactionCommitted).toBe(true);
        expect(fakeDb.nestedTransactionRolledBack).toBe(false);
        expect(fakeDb.updates).toHaveLength(1);

        const update = fakeDb.updates[0]!;
        expect(update.values).toEqual({
            completed: false,
            streak: 0,
            latestMark: today,
            prevLatestMark: today,
        });
    });

    it("does nothing when the habit was already marked today", async () => {
        fakeDb.reset([makeRow({ latestMark: new Date(2026, 10, 5, 8) })]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.transactionCommitted).toBe(true);
        expect(fakeDb.transactionRolledBack).toBe(false);
        expect(fakeDb.nestedTransactionRolledBack).toBe(false);
        expect(fakeDb.updates).toHaveLength(0);
    });

    it("migrates incomplete habit options for the current habit", async () => {
        fakeDb.reset([
            makeRow({
                latestMark: new Date(2026, 10, 5, 8),
                habitOptions: { type: "yesNo", targetGoal: 0 },
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.updates).toHaveLength(1);

        const update = fakeDb.updates[0]!;
        expect(update.whereCalled).toBe(true);
        expect(update.whereArg).toBeDefined();
        expect(update.values).toEqual({
            habitOptions: {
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
            },
        });
    });

    it("records an invalid latestMark as failed without rolling back the outer transaction", async () => {
        fakeDb.reset([
            makeRow({
                id: 1,
                title: "Broken habit",
                latestMark: new Date("not a date"),
            }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({
            success: true,
            data: { 1: "Broken habit" },
        });
        expect(fakeDb.transactionCommitted).toBe(true);
        expect(fakeDb.transactionRolledBack).toBe(false);
        expect(fakeDb.nestedTransactionRolledBack).toBe(true);
        expect(fakeDb.updates).toHaveLength(0);
    });

    it("keeps processing and commits valid habits after an invalid row", async () => {
        const yesterday = new Date(2026, 10, 4, 12);
        const twoDaysAgo = new Date(2026, 10, 3, 12);
        const today = new Date(localISODate(new Date(2026, 10, 5, 12)))
        fakeDb.reset([
            makeRow({ id: 1, title: "Yesterday habit", latestMark: yesterday }),
            makeRow({ id: 2, title: "Broken habit", latestMark: new Date("not a date") }),
            makeRow({ id: 3, title: "Old habit", latestMark: twoDaysAgo }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({
            success: true,
            data: { 2: "Broken habit" },
        });
        expect(fakeDb.transactionCommitted).toBe(true);
        expect(fakeDb.transactionRolledBack).toBe(false);
        expect(fakeDb.nestedTransactionRolledBack).toBe(true);
        expect(fakeDb.updates).toHaveLength(2);
        expect(fakeDb.updates[0]!.values).toEqual({
            streak: 0,
            bestStreak: 0,
            completed: false,
            prevLatestMark: yesterday,
        });
        expect(fakeDb.updates[1]!.values).toEqual({
            completed: false,
            streak: 0,
            latestMark: today,
            prevLatestMark: today,
        });
    });

    it("processes multiple habits in a single transaction", async () => {
        const yesterday = new Date(2026, 10, 4, 12);
        const twoDaysAgo = new Date(2026, 10, 3, 12);
        const today = new Date(localISODate(new Date(2026, 10, 5, 12)))
        fakeDb.reset([
            makeRow({ id: 1, latestMark: yesterday }),
            makeRow({ id: 2, latestMark: twoDaysAgo }),
            makeRow({ id: 3, latestMark: today }),
        ]);

        const result = await dayReroll();

        expect(result).toEqual({ success: true, data: {} });
        expect(fakeDb.transactionCommitted).toBe(true);
        expect(fakeDb.nestedTransactionRolledBack).toBe(false);
        expect(fakeDb.updates).toHaveLength(2);
        expect(fakeDb.updates[0]!.values).toEqual({
            streak: 0,
            bestStreak: 0,
            completed: false,
            prevLatestMark: yesterday,
        });
        expect(fakeDb.updates[1]!.values).toEqual({
            completed: false,
            streak: 0,
            latestMark: today,
            prevLatestMark: today,
        });
    });
});
