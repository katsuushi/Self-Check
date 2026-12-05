import { eq } from "drizzle-orm"
import { db } from "@/db/client"
import { habit } from "@/db/schema"
import type { Result } from "@/types"
import { timeDifference } from "@/helper/helperfn"
import { calculateInterval, resetLoop, resetStreak, skipDay, todayNeedsLogging } from "@/helper/logfn"
import { migrateHabitOptions } from "@/helper/habitOptions"

export const dayReroll = async (): Promise<Result> => {
    const failed: Record<number, string> = {};
    try {
        db.transaction((tx) => {
            const rows = tx.select().from(habit).all()
            for (const row of rows) {
                try {
                    tx.transaction((tx2) => {
                        const habitOptions = row.habitOptions ?? {};
                        if (!("type" in habitOptions && typeof habitOptions.type === "string") ||
                            !("targetGoal" in habitOptions && typeof habitOptions.targetGoal === "number") ||
                            !("frequencyType" in habitOptions && typeof habitOptions.frequencyType === "string") ||
                            !("frequencyAmount" in habitOptions && typeof habitOptions.frequencyAmount === "number") ||
                            !("logDays" in habitOptions && Array.isArray(habitOptions.logDays))) {
                            const newOptions = migrateHabitOptions(habitOptions);
                            row.habitOptions = newOptions
                            tx2.update(habit)
                                .set({ habitOptions: newOptions })
                                .where(eq(habit.id, row.id))
                                .run()
                        }

                        let checkIfLogged = true
                        if (!todayNeedsLogging(row.habitOptions) && row.habitOptions.frequencyType === "specificDays") {
                            skipDay(tx2, row)
                            checkIfLogged = false
                        }

                        if (checkIfLogged) {
                            const difference = timeDifference(row.latestMark);
                            const interval = calculateInterval(row.habitOptions, row.habitHistory);
                            if (Number.isNaN(difference) || Number.isNaN(interval)) {
                                tx2.rollback()
                            }
                            if (difference >= 1 && difference < interval) resetLoop(tx2, row)
                            else if (difference >= interval) resetStreak(tx2, row)
                        }

                    })
                } catch {
                    failed[row.id] = row.title;
                }
            }
        })
    } catch {
        return { success: false, error: "The dayReroll transaction failed." }
    }
    return { success: true, data: failed };
}
