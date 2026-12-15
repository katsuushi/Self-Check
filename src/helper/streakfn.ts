import type { HabitOptions, HabitHistory, HabitFrequency, EvaluateDate_EndRun } from "@/types";
import { addDaysToISODate } from "./helperfn";

export const endRun = (runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, isoDate: string, today: string): EvaluateDate_EndRun => {
    if (!foundCurrent && isoDate !== today) {
        currentStreak = runStreak
        foundCurrent = true
    }
    if (runStreak > bestStreak) {
        bestStreak = runStreak
    }
    return { runStreak: 0, currentStreak: currentStreak, bestStreak: bestStreak, foundCurrent: foundCurrent }
}

export const getStartDate = (currentDate: Date, startDate: Date, frequencyType: HabitFrequency) => {
    if (frequencyType !== "everyXDays") return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12)
    else return new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12)
}

export const wasMarked = (date: string, history: HabitHistory, options: HabitOptions) => {
    return typeof history[date] === "boolean" && history[date] === true || typeof history[date] === "number" && history[date] >= options.targetGoal
}
export const wasSkipped = (history: HabitHistory, date: string) => {
    return history[date] === false
}
export const checkEndReached = (currentStreak: number, bestStreak: number, runStreak: number, date: string, firstLog: string, today: string, foundCurrent: boolean, options: HabitOptions) => {
    // We have to check if the date isn't the last date in the loop, if it is, before ending the loop assign bestStreak and currentStreak
    if (date === firstLog) {
        if (!foundCurrent) currentStreak = runStreak
        if (runStreak > bestStreak) {
            bestStreak = runStreak
        }
    }
    return { currentStreak: currentStreak, bestStreak: bestStreak }
}

export const doesntNeedLogging = (date: string, dayOfWeek: number, requiredDays: Array<string>, options: HabitOptions) => {
    return !options.logDays.includes(dayOfWeek) && options.frequencyType === "specificDays" || !requiredDays.includes(date) && options.frequencyType === "everyXDays"
}


export const getNextExpectedDate = (xDaysInterval: number, date: string) => {
    const newExpectedDate = addDaysToISODate(date, xDaysInterval);
    return { everyXDays_expectedLog: newExpectedDate, getNextDate: false };
}

export const xDays_GetRequiredDays = (options: HabitOptions, history: HabitHistory, dayInterval: number, today: string, firstLog: string) => {
    if (options.frequencyType !== "everyXDays") return []

    const interval = Number.isFinite(dayInterval) && dayInterval > 0 ? Math.floor(dayInterval) : 1;
    const requiredDays: Array<string> = [];
    let everyXDays_expectedLog = firstLog
    let date = firstLog

    while (date <= today) {
        const marked = wasMarked(date, history, options)
        const skipped = wasSkipped(history, date)

        if (date === everyXDays_expectedLog) {
            requiredDays.push(date)

            // A skipped or missed required day still advances the recurring schedule.
            // Today's required day stays pending until it has actually passed.
            if (marked || skipped || date < today) {
                everyXDays_expectedLog = addDaysToISODate(date, interval)
            }
        } else if (marked) {
            // Logging on a rest day restarts the interval from that day.
            everyXDays_expectedLog = addDaysToISODate(date, interval)
        }

        date = addDaysToISODate(date, 1)
    }

    return requiredDays;
}
