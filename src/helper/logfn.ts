import { eq } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import type { HabitTx } from "@/db/client";
import { habit } from "@/db/schema";
import type { HabitHistory, HabitOptions } from "@/types";
import { isValidISODate, localISODate } from "./helperfn";
import { calculateNewStreak } from "./calculateNewStreak";

export const resetLoop = (tx: HabitTx, row: InferSelectModel<typeof habit>) => {
    const newStreaks = calculateNewStreak(row.habitHistory, row.habitOptions, row.createdAt)
    tx.update(habit).set({ streak: newStreaks.newStreak, bestStreak: newStreaks.newBestStreak, completed: false, prevLatestMark: row.latestMark }).where(eq(habit.id, row.id)).run();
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

export const todayNeedsLogging = (options: HabitOptions, today: string = localISODate(), requiredDays: Array<string> = []) => {
    if (options.frequencyType === "specificDays") {
        const date = new Date(today)
        return options.logDays.includes(date.getDay());
    }
    if (options.frequencyType === "everyXDays") return requiredDays.includes(today);
    return true;
}

export const skipDay = (tx: HabitTx, row: InferSelectModel<typeof habit>) => {
    // unused
    const today = localISODate()
    const newStreaks = calculateNewStreak(row.habitHistory, row.habitOptions, row.createdAt)
    tx.update(habit).set({ streak: newStreaks.newStreak, bestStreak: newStreaks.newBestStreak, latestMark: new Date(today) }).where(eq(habit.id, row.id)).run()
}

export const calculateInterval = (options: HabitOptions, history: HabitHistory): number => {
    // Calculates the interval until habit streak is reset.
    if (options.frequencyType === "everyday") {
        return 2;

    } else if (options.frequencyType === "specificDays") {
        const latestLog = Object.keys(history).filter(isValidISODate).sort().at(-1);
        let latestLogDate;
        if (latestLog) latestLogDate = new Date(latestLog);
        else latestLogDate = new Date(localISODate());
        let weekDay = latestLogDate.getDay();
        let iterations = 1;
        while (!options.logDays.includes(weekDay) || iterations === 1) {
            if (weekDay === 6) weekDay = 0
            else weekDay += 1
            iterations += 1
        }
        return iterations
    } else if (options.frequencyType === "everyXDays") {
        const everyXDaysValue = Number.isFinite(options.everyXDaysValue) && options.everyXDaysValue > 0
            ? Math.floor(options.everyXDaysValue)
            : 1;
        return everyXDaysValue + 1;
    }
    return 2 // Fallback
}
