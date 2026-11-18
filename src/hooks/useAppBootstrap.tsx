import { useMigrations } from "drizzle-orm/expo-sqlite/migrator"
import { db } from "../db/client"
import migrations from "../../drizzle/migrations"
import { dayReroll } from "@/services/dayReroll";
import { useState, useEffect } from "react"

export default function useAppBootStrap() {
    const { success, error: migrationError } = useMigrations(db, migrations);
    const [rerollDone, setRerollDone] = useState(false)
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null)

    const calendarReroll = async (isCancelled: () => boolean) => {
        const res = await dayReroll()
        if (isCancelled()) return;
        setRerollDone(true)
        if (!res.success) {
            setSpawnExceptionMessage(res.error ?? "DayReroll failed")
            return
        }
        if (res.data && typeof res.data === "object") {
            const failedTitles = Object.values(res.data).filter(
                (value): value is string => typeof value === "string"
            )
            if (failedTitles.length > 0) {
                setSpawnExceptionMessage(`Failed to reroll habits: ${failedTitles.join(", ")}.`)
            }
        }
    }

    useEffect(() => {
        if (!success) return;

        let cancelled = false;

        void calendarReroll(() => cancelled)

        return () => {
            cancelled = true;
        }

    }, [success])


    return {
        ready: success && rerollDone,
        migrationError: migrationError?.message,
        rerollError: SpawnExceptionMessage,
        dismissRerollError: () => setSpawnExceptionMessage(null),
    }

}
