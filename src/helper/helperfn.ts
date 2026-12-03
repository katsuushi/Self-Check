import { eq } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import type { HabitTx } from "@/db/client";
import { habit } from "@/db/schema";
import type { HabitHistory, HabitOptions } from "@/types";

export function localISODate(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}
export const isoDateRange = (start: Date = new Date("2020-01-01"), end = new Date()) => {
    const out: string[] = [];
    const d = new Date(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()));
    const last = new Date(Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()));

    while (d <= last) {
        out.push(d.toISOString().slice(0, 10));
        d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
}
export const applyHistoryValue = (
    habitHistory: HabitHistory,
    value: number,
    amount?: number,
    isoDate = localISODate()
): HabitHistory => {
    const history = { ...habitHistory };
    if (value === 1) {
        history[isoDate] = (amount && Number.isFinite(amount) && amount > 0 ? amount : true);
    } else if (value === 0 && isoDate in history) {
        delete history[isoDate];
    } else if (value === 2) {
        history[isoDate] = false;
    }

    return history;
}

export const timeDifference = (latestMark: Date): number => {
    if (Number.isNaN(latestMark.getTime())) return NaN;

    const localDay = (d: Date) =>
        Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

    return Math.round((localDay(new Date()) - localDay(latestMark)) / 864e5);
};

export const resetLoop = (tx: HabitTx, row: InferSelectModel<typeof habit>) => {
    tx.update(habit).set({ completed: false, prevLatestMark: row.latestMark }).where(eq(habit.id, row.id)).run();
}

export const resetStreak = (tx: HabitTx, row: InferSelectModel<typeof habit>) => {
    const today = localISODate()
    tx.update(habit).set({
        completed: false,
        streak: 0,
        latestMark: new Date(today),
        prevLatestMark: new Date(today),
    }).where(eq(habit.id, row.id)).run()
}

export const todayNeedsLogging = (options: HabitOptions) => {
    const today = new Date(localISODate());
    const weekDay = today.getDay();
    if (options.logDays.includes(weekDay) && options.frequencyType === "specificDays") return true;
    else return false;
}

export const skipDay = (tx: HabitTx, row: InferSelectModel<typeof habit>) => {
    const today = localISODate()
    tx.update(habit).set({ prevLatestMark: new Date(today) }).where(eq(habit.id, row.id)).run()
}

export const calculateTotalUnits = (history: HabitHistory) => {
    let totalUnits = 0;
    for (const date in history) {
        if (typeof history[date] === "number") {
            totalUnits += history[date]
        }
    }
    return Number(totalUnits.toFixed(2))
}

export const isValidISODate = (date: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const d = new Date(date);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
};
