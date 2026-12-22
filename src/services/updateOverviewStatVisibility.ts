import { eq } from "drizzle-orm"
import { db } from "../db/client"
import type { Success, OverviewStatVisibility } from "@/types"
import { habit } from "@/db/schema"

export const updateOverviewStatVisibility = async (id: number, newOverviewStatVisibility: OverviewStatVisibility): Promise<Success> => {
    if (!id) return { success: false, error: "You haven't passed an id!" }
    try {
        const [row] = await db.select().from(habit).where(eq(habit.id, id));
        if (!row) return { success: false, error: "Didn't find a row, the id may be invalid" }

        const newOptions = {
            ...row.habitOptions,
            overviewStatVisibility: newOverviewStatVisibility
        }

        await db.update(habit).set({ habitOptions: newOptions }).where(eq(habit.id, id))
        return { success: true }
    } catch {
        return { success: false, error: "Failed to setOverviewStatVisibility" }
    }
}
