import { useMigrations } from "drizzle-orm/expo-sqlite/migrator"
import { db } from "../db/client"
import migrations from "../../drizzle/migrations"
import { dayReroll } from "@/services/dayReroll";
import { useState, useEffect, useMemo } from "react"
import { Asset } from "expo-asset";
import { useCurrentDate } from "@/stores/currentDate";
import { localISODate } from "@/helper/helperfn";
import { useTimeListener } from "./useTimeListener";

const localImgs = [
    require("@/assets/images/arrow-down.png"),
    require("@/assets/images/arrow-up.png"),
    require("@/assets/images/checkmark.png"),
    require("@/assets/images/checkmark-black.png"),
    require("@/assets/images/checkmark-grayed.png"),
    require("@/assets/images/dots.png"),

    require("@/assets/images/clock.png"),
    require("@/assets/images/fire.png"),
    require("@/assets/images/medal.png"),
    require("@/assets/images/right-arrow.png"),
    require("@/assets/images/left-arrow.png"),
    require("@/assets/images/calendar.png"),
]

export default function useAppBootStrap() {
    const { success, error: migrationError } = useMigrations(db, migrations);
    const [rerollDone, setRerollDone] = useState(false)
    const [preloadDone, setPreloadDone] = useState(false)
    const [storeSet, setStoreSet] = useState(false)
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

    const preloadImages = async (isCancelled: () => boolean) => {
        if (isCancelled()) return;
        try {
            const localPromise = localImgs.map((img) => Asset.fromModule(img).downloadAsync());
            await Promise.all(localPromise)
        } catch {
            console.warn("Preloading assets failed.")
        } finally {
            setPreloadDone(true)
        }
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

        (async () => preloadImages(() => cancelled))();
        setCurrentDateStore();
        void calendarReroll(() => cancelled);

        return () => {
            cancelled = true;
        }

    }, [success])


    return {
        ready: success && rerollDone && preloadDone && storeSet,
        migrationError: migrationError?.message,
        rerollError: SpawnExceptionMessage,
        dismissRerollError: () => setSpawnExceptionMessage(null),
    }

}
