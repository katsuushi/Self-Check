import { eq } from "drizzle-orm"
import { db } from "../db/client"
import type { ReturnData, VisibilityOptions } from "@/types"
import { habit } from "@/db/schema"

export const getVisibilityOptions = async (id: number): Promise<ReturnData<VisibilityOptions>> => {
    if (!id) return { success: false, error: "You haven't passed an id!" }
    try {
        const [row] = await db.select().from(habit).where(eq(habit.id, id));
        if (!row) return { success: false, error: "Didn't find a row, the id may be invalid" }
        return { success: true, data: row.habitOptions.visibilityOptions }
    } catch {
        return { success: false, error: "Failed to get visibilityOptions" }
    }
}
