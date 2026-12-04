import { db } from "../db/client"
import { habit } from "@/db/schema"
import { eq } from "drizzle-orm"
import { normalizeHabitOptions } from "@/helper/habitOptions"
import type { HabitOptions, EditHabit } from "@/types"
import { calculateNewStreak } from "@/helper/calculateNewStreak"

export const updateHabit = async (
    id: number,
    title: string,
    description: string,
    color: string,
    habitOptions: HabitOptions
): Promise<EditHabit> => {

    if (!id || !title || !color || !habitOptions) {
        return { success: false, error: "One of the fields is missing" }
    }

    const [row] = await db.select().from(habit).where(eq(habit.id, id));

    const normalizedOptions = normalizeHabitOptions(habitOptions)

    const newStreaks = calculateNewStreak(row.habitHistory, normalizedOptions, row.createdAt)

    const update = await db
        .update(habit)
        .set({
            title: title,
            description: description,
            color: color,
            streak: newStreaks.newStreak,
            bestStreak: newStreaks.newBestStreak,
            habitOptions: normalizedOptions,
        })
        .where(eq(habit.id, id))
    if (update.changes === 0) {
        return { success: false, error: "No rows were affected, the id you passed could be invalid." }
    }
    return { success: true, data: { newStreak: newStreaks.newStreak, newBestStreak: newStreaks.newBestStreak } }
}
