import { eq } from "drizzle-orm"
import { db } from "../db/client"
import type { ReturnData, OverviewStatVisibility } from "@/types"
import { habit } from "@/db/schema"

export const getOverviewStatVisibility = async (id: number): Promise<ReturnData<OverviewStatVisibility>> => {
    if (!id) return { success: false, error: "You haven't passed an id!" }
    try {
        const [row] = await db.select().from(habit).where(eq(habit.id, id));
        if (!row) return { success: false, error: "Didn't find a row, the id may be invalid" }
        return { success: true, data: row.habitOptions.overviewStatVisibility }
    } catch {
        return { success: false, error: "Failed to get overviewStatVisibility" }
    }
}
