import { db } from "@/db/client"
import { habit } from "@/db/schema"
import type { Result } from "@/types"
import { resetLoop, resetStreak, timeDifference } from "@/helper/helperfn"

export const dayReroll = async (): Promise<Result> => {
    const failed: Record<number, string> = {};
    try {
        db.transaction((tx) => {
            const rows = tx.select().from(habit).all()
            for (const row of rows) {
                try {
                    tx.transaction((tx2) => {
                        const difference = timeDifference(row.latestMark);
                        if (Number.isNaN(difference)) {
                            tx2.rollback()
                        }
                        if (difference === 1) resetLoop(tx2, row)
                        else if (difference >= 2) resetStreak(tx2, row)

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
