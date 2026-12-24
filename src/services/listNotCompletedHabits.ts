import { asc, eq } from "drizzle-orm"
import { db } from "../db/client"
import { habit } from "@/db/schema"
import type { ListHabits, ReturnData } from "@/types"
import { todayNeedsLogging } from "@/helper/logfn"
import { xDays_GetRequiredDays } from "@/helper/streakfn"
import { localISODate } from "@/helper/helperfn"

const listNotCompletedHabits = async (): Promise<ReturnData<ListHabits[]>> => {
    try {
        const res = await db.select().from(habit).where(eq(habit.completed, false)).orderBy(asc(habit.id));
        const today = localISODate();
        const data: ListHabits[] = res.map((row) => {
            const requiredDays = row.habitOptions.frequencyType === "everyXDays"
                ? xDays_GetRequiredDays(row.habitOptions, row.habitHistory, today)
                : undefined;
            const needsLogging = row.habitOptions.frequencyType === "everyXDays" ? requiredDays && requiredDays.length > 0 ? todayNeedsLogging(row.habitOptions, today, requiredDays) : true : todayNeedsLogging(row.habitOptions, today, requiredDays)
            return {
                ...row,
                needsLogging,
                requiredDays,
            };
        });
        return { success: true, data: data }
    } catch {
        return { success: false, error: "There was an error trying to load habits." }
    }
} 
