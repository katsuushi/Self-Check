import { useMigrations } from "drizzle-orm/expo-sqlite/migrator"
import { db } from "../db/client"
import migrations from "../../drizzle/migrations"
import { dayReroll } from "@/services/dayReroll";
import { useState, useEffect } from "react"
import { Asset } from "expo-asset";
import { Image } from "expo-image";

export default function useAppBootStrap() {
    const { success, error: migrationError } = useMigrations(db, migrations);
    const [rerollDone, setRerollDone] = useState(false)
    const [preloadDone, setPreloadDone] = useState(false)
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null)

    const localImgs = [
        require("@/assets/images/arrow-down.png"),
        require("@/assets/images/arrow-up.png"),
        require("@/assets/images/checkmark.png"),
        require("@/assets/images/dots.png"),

        require("@/assets/images/clock.png"),
        require("@/assets/images/fire.png"),
        require("@/assets/images/medal.png"),
        require("@/assets/images/right-arrow.png"),
        require("@/assets/images/calendar.png")
    ]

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

    const preloadImages = async () => {
        console.log("doing preloadImgs")
        try {
            console.log("try")
            const localPromise = localImgs.map((img) => Asset.fromModule(img).downloadAsync());
            await Promise.all(localPromise)
        } catch {
            console.warn("Preloading assets failed.")
        } finally {
            console.log("preloadDone")
            setPreloadDone(true)
        }
    }

    useEffect(() => {
        if (!success) return;

        let cancelled = false;

        (async () => preloadImages())();
        void calendarReroll(() => cancelled);

        return () => {
            cancelled = true;
        }

    }, [success])


    return {
        ready: success && rerollDone && preloadDone,
        migrationError: migrationError?.message,
        rerollError: SpawnExceptionMessage,
        dismissRerollError: () => setSpawnExceptionMessage(null),
    }

}
