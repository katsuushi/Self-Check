import { db } from "../db/client"
import { habit } from "@/db/schema"
import { calculateNewStreak } from "@/helper/calculateNewStreak"
import { normalizeHabitOptions } from "@/helper/habitOptions"
import type { HabitOptions, Success } from "@/types"

export const createHabit = async (
    title: string,
    description: string,
    color: string,
    habitOptions: HabitOptions
): Promise<Success> => {

    if (!title || !color || !habitOptions) {
        return { success: false, error: "One of the fields is missing" }
    }

    let streak = 0;
    let bestStreak = 0;
    const date = new Date()
    const normalizedOptions = normalizeHabitOptions(habitOptions)
    if (normalizedOptions.frequencyType === "specificDays") {
        const newStreaks = calculateNewStreak({}, normalizedOptions, date);
        streak = newStreaks.newStreak;
        bestStreak = newStreaks.newBestStreak;
    }

    try {
        await db.insert(habit).values({
            title: title,
            description: description,
            color: color,
            streak: streak,
            bestStreak: bestStreak,
            latestMark: date,
            prevLatestMark: date,
            createdAt: date,
            habitHistory: {},
            habitOptions: normalizedOptions
        })
    } catch (error) {
        return { success: false, error: "Inserting into database failed" }
    }
    return { success: true }
}
