import { asc } from "drizzle-orm"
import { db } from "../db/client"
import { habit } from "@/db/schema"
import type { ListHabits, ReturnData } from "@/types"
import { todayNeedsLogging } from "@/helper/logfn"

export const listHabits = async (): Promise<ReturnData<ListHabits[]>> => {
    try {
        const res = await db.select().from(habit).orderBy(asc(habit.id));
        const data: ListHabits[] = res.map((row) => ({
            ...row,
            needsLogging: (row.habitOptions.frequencyType === "specificDays" ? todayNeedsLogging(row.habitOptions) : true)
        }));
        return { success: true, data: data }
    } catch {
        return { success: false, error: "There was an error trying to load habits." }
    }
} 
