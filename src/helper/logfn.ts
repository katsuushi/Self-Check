import { eq } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";
import type { HabitTx } from "@/db/client";
import { habit } from "@/db/schema";
import type { HabitOptions } from "@/types";
import { localISODate } from "./helperfn";
import { calculateNewStreak } from "./calculateNewStreak";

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

export const todayNeedsLogging = (options: HabitOptions, today: string = localISODate()) => {
    if (options.frequencyType !== "specificDays") return true;
    const date = new Date(today)
    const weekDay = date.getDay();
    if (options.logDays.includes(weekDay) && options.frequencyType === "specificDays") return true;
    else return false;
}

export const skipDay = (tx: HabitTx, row: InferSelectModel<typeof habit>) => {
    const today = localISODate()
    const newStreaks = calculateNewStreak(row.habitHistory, row.habitOptions, row.createdAt)
    tx.update(habit).set({ streak: newStreaks.newStreak, bestStreak: newStreaks.newBestStreak, latestMark: new Date(today) }).where(eq(habit.id, row.id)).run()
}
