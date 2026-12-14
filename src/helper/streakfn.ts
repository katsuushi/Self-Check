import { HabitOptions, HabitHistory, HabitFrequency, EvaluateDate_EndRun } from "@/types";
import { localISODate } from "./helperfn";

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
    if (date === firstLog && options.frequencyType !== "everyXDays" || date === today && options.frequencyType === "everyXDays") {
        if (!foundCurrent) currentStreak = runStreak
        if (runStreak > bestStreak) {
            bestStreak = runStreak
        }
    }
    return { currentStreak: currentStreak, bestStreak: bestStreak }
}

export const doesntNeedLogging = (date: string, dayOfWeek: number, xDays_ExpectedLog: string, options: HabitOptions) => {
    return !options.logDays.includes(dayOfWeek) && options.frequencyType === "specificDays" || date !== xDays_ExpectedLog && options.frequencyType === "everyXDays"
}


export const getNextExpectedDate = (xDaysInterval: number, date: string) => {
    const newDate = new Date(date)
    newDate.setDate(newDate.getDate() + xDaysInterval)
    const newExpectedDate = localISODate(newDate);
    return { everyXDays_expectedLog: newExpectedDate, getNextDate: false };
}

export const xDays_GetRequiredDays = (options: HabitOptions, history: HabitHistory, interval: number, today: string, firstLog: string) => {
    const requiredDays: Array<string> = [];
    let date = getStartDate(new Date(), new Date(firstLog), options.frequencyType);
    let everyXDays_expectedLog = firstLog
    let isoDate = localISODate(date)
    do {
        process.stdout.write(`${isoDate}\n`)

        if (isoDate === everyXDays_expectedLog) {
            ({ everyXDays_expectedLog } = getNextExpectedDate(interval, isoDate));
            requiredDays.push(isoDate)
        }
        if (wasMarked(isoDate, history, options)) {
            ({ everyXDays_expectedLog } = getNextExpectedDate(interval, isoDate));
        }

        date.setDate(date.getDate() + interval)
        isoDate = localISODate(date)
    }
    while (isoDate < today);
    return requiredDays;
}
