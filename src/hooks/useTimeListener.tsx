import { localISODate, secondaryTimeISODate } from "@/helper/helperfn"
import { useCurrentDate } from "@/stores/currentDate"
import { useEffect, useRef } from "react"
import { AppState } from "react-native"

export const useTimeListener = (ready: boolean, callback: () => void | Promise<void>) => {
    const callbackRef = useRef(callback);
    const lastTime = useRef(secondaryTimeISODate())
    const updateDate = useCurrentDate.getState().updateDate;

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        if (!ready) return;
        lastTime.current = secondaryTimeISODate()

        const check = async () => {
            const now = new Date()
            const today = localISODate(now)
            const logicalToday = secondaryTimeISODate(now)
            if (logicalToday === lastTime.current) return;
            lastTime.current = logicalToday;
            try {
                await callbackRef.current();
            } finally {
                updateDate(today);
            }
        };

        const id = setInterval(check, 30000);
        const sub = AppState.addEventListener("change", (state) => {
            if (state === "active") check();
        });

        return () => {
            clearInterval(id);
            sub.remove();
        };
    }, [ready, updateDate]);
}
