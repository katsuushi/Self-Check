import { asc } from "drizzle-orm"
import { db } from "../db/client"
import { habit } from "@/db/schema"
import type { Habit, ReturnData } from "@/types"

export const listHabits = async (): Promise<ReturnData<Habit[]>> => {
    try {
        const res = await db.select().from(habit).orderBy(asc(habit.id));
        return { success: true, data: res }
    } catch {
        return { success: false, error: "There was an error trying to load habits." } 
    }
} 
