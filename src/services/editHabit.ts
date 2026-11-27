import { db } from "../db/client"
import { habit } from "@/db/schema"
import { eq } from "drizzle-orm"
import { normalizeHabitOptions } from "@/helper/habitOptions"
import type { HabitOptions, Success } from "@/types"

export const updateHabit = async (
    id: number,
    title: string,
    description: string,
    color: string,
    habitOptions: HabitOptions
): Promise<Success> => {

    if (!id || !title || !color || !habitOptions) {
        return { success: false, error: "One of the fields is missing" }
    }

    const normalizedOptions = normalizeHabitOptions(habitOptions)

    const res = await db
        .update(habit)
        .set({
            title: title,
            description: description,
            color: color,
            habitOptions: normalizedOptions,
        })
        .where(eq(habit.id, id))
    if (res.changes === 0) {
        return { success: false, error: "No rows were affected, the id you passed could be invalid." }
    }
    return { success: true }
}
