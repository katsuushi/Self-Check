import { db } from "../db/client"
import { habit } from "@/db/schema"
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

    const normalizedOptions = normalizeHabitOptions(habitOptions)

    const date = new Date()
    try {
        await db.insert(habit).values({
            title: title,
            description: description,
            color: color,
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
