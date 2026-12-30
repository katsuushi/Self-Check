import { useMigrations } from "drizzle-orm/expo-sqlite/migrator"
import { db } from "../db/client"
import migrations from "../../drizzle/migrations"
import { dayReroll } from "@/services/dayReroll";
import { useState, useEffect } from "react"
import { useCurrentDate } from "@/stores/currentDate";
import { localISODate } from "@/helper/helperfn";
import { useTimeListener } from "./useTimeListener";
import { useSettings } from "@/stores/settingsStore";

export default function useAppBootStrap() {
    const { success, error: migrationError } = useMigrations(db, migrations);
    const [rerollDone, setRerollDone] = useState(false)
    const [storeSet, setStoreSet] = useState(false)
    const [loadedSettings, setLoadedSettings] = useState(useSettings.persist.hasHydrated())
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

    const checkSettings = () => {
        const hydration = useSettings.persist.onFinishHydration(() => setLoadedSettings(true))
        if (useSettings.persist.hasHydrated()) setLoadedSettings(true)
        return hydration
    }

    const setCurrentDateStore = () => {
        try {
            const { currentDate, updateDate } = useCurrentDate.getState()
            if (currentDate === "") updateDate(localISODate())
        } catch (err) {
            console.warn("Startup: Couldn't set the currentDateStore to store localISODate(). Below is the error:")
            console.log(err)
        } finally {
            setStoreSet(true)
        }
    }

    useTimeListener(success && rerollDone, () => calendarReroll(() => false));

    useEffect(() => {
        if (!success) return;

        let cancelled = false;

        setCurrentDateStore();
        checkSettings()
        void calendarReroll(() => cancelled);

        return () => {
            cancelled = true;
        }

    }, [success, loadedSettings])


    return {
        ready: success && rerollDone && storeSet,
        migrationError: migrationError?.message,
        rerollError: SpawnExceptionMessage,
        dismissRerollError: () => setSpawnExceptionMessage(null),
    }
}
