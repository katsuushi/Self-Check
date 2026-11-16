import { db } from "@/db/client"
import { habit } from "@/db/schema"
import { eq } from "drizzle-orm"
import type { Result } from "@/types"
import { applyHistoryValue } from "@/helper/helperfn"
import { calculateNewStreak } from "@/helper/calculateNewStreak"

export const onMarkHabit = async (id: number, value: 0 | 1): Promise<Result> => {
    if (!id) return { success: false, error: "No id has been passed." }
    if (value !== 0 && value !== 1) return { success: false, error: "The value parameter is invalid." }

    try {
        return db.transaction((tx) => {
            const [row] = tx.select().from(habit).where(eq(habit.id, id)).all()
            if (!row) return { success: false, error: "Could not find the habit" }

            let newStreak = row.streak
            let newBestStreak = row.bestStreak
            let newLatestMark: Date
            const history = applyHistoryValue(row.habitHistory, value)

            if (value === 0) {
                newLatestMark = row.prevLatestMark
            } else {
                newLatestMark = new Date()
            }

            try {
                const newStreaks = calculateNewStreak(history, row.createdAt)
                newBestStreak = newStreaks.newBestStreak
                newStreak = newStreaks.newStreak

                tx.update(habit).set({
                    streak: newStreak,
                    bestStreak: newBestStreak,
                    completed: value === 1,
                    latestMark: newLatestMark,
                    habitHistory: history,
                }).where(eq(habit.id, id)).run()

                return { success: true, data: { streak: newStreak, completed: value === 1 } }
            } catch {
                return { success: false, error: "The createdAt date is invalid!" }
            }
        })
    } catch {
        return { success: false, error: "The onMarkHabit transaction failed" }
    }
}
