import type { EvaluateDate, HabitFrequency, HabitHistory, HabitOptions, NewStreaks } from "@/types";
import { isValidISODate, localISODate } from "./helperfn";

export const calculateNewStreak = (
    history: HabitHistory,
    options: HabitOptions,
    createdAt: Date,
    currentDate = new Date(),
): NewStreaks => {
    if (Number.isNaN(createdAt.getTime())) throw new Error("The createdAt date is invalid!")

    const historyDates = Object.keys(history).filter(isValidISODate).sort()
    const firstLog = options.frequencyType === "specificDays" ? historyDates[0] < localISODate(createdAt) ? historyDates[0] : localISODate(createdAt) : historyDates[0] ?? localISODate(createdAt)
    const today = localISODate(currentDate);
    const xDaysInterval = options.everyXDaysValue
    const date = getStartDate(currentDate, new Date(firstLog), options.frequencyType)
    let runStreak = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let foundCurrent = false;
    let isoDate: string;

    do {
        isoDate = localISODate(date);
        ({ runStreak, currentStreak, bestStreak, foundCurrent } = evaluateDate(options, isoDate, firstLog, today, runStreak, currentStreak, bestStreak, foundCurrent, xDaysInterval, history));
        date.setDate(options.frequencyType !== "everyXDays" ? date.getDate() - 1 : date.getDate() + 1)
    } while (isoDate > firstLog)

    return { newStreak: currentStreak, newBestStreak: bestStreak }
}

const evaluateDate = (options: HabitOptions, date: string, firstLog: string, today: string, runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, xDaysInterval: number, history: HabitHistory): EvaluateDate => {
    const thisDay = new Date(date)
    const dayOfWeek = thisDay.getDay()
    let checkLog = true;
    if (!options.logDays.includes(dayOfWeek) && options.frequencyType === "specificDays") {
        checkLog = false;
        runStreak += 1
    }
    if (checkLog) {
        if (date in history) {
            if (wasMarked(date, history, options)) runStreak += 1
            else if (!(wasSkipped(history, date))) ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
        }
        else {
            ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
        }
    }
    ({ currentStreak, bestStreak } = checkEndReached(currentStreak, bestStreak, runStreak, date, firstLog, today, foundCurrent, options))
    return { runStreak: runStreak, currentStreak: currentStreak, bestStreak: bestStreak, foundCurrent: foundCurrent }
}

const endRun = (runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, isoDate: string, today: string): EvaluateDate => {
    if (!foundCurrent && isoDate !== today) {
        currentStreak = runStreak
        foundCurrent = true
    }
    if (runStreak > bestStreak) {
        bestStreak = runStreak
    }
    return { runStreak: 0, currentStreak: currentStreak, bestStreak: bestStreak, foundCurrent: foundCurrent }
}

const getStartDate = (currentDate: Date, startDate: Date, frequencyType: HabitFrequency) => {
    if (frequencyType !== "everyXDays") return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12)
    else return new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12)
}

const wasMarked = (date: string, history: HabitHistory, options: HabitOptions) => {
    return typeof history[date] === "boolean" && history[date] === true || typeof history[date] === "number" && history[date] >= options.targetGoal
}
const wasSkipped = (history: HabitHistory, date: string) => {
    return history[date] === false
}
const checkEndReached = (currentStreak: number, bestStreak: number, runStreak: number, date: string, firstLog: string, today: string, foundCurrent: boolean, options: HabitOptions) => {
    // We have to check if the date isn't the last date in the loop, if it is, before ending the loop assign bestStreak and currentStreak
    if (date === firstLog && options.frequencyType !== "everyXDays" || date === today && options.frequencyType === "everyXDays") {
        if (!foundCurrent) currentStreak = runStreak
        if (runStreak > bestStreak) {
            bestStreak = runStreak
        }
    }
    return { currentStreak: currentStreak, bestStreak: bestStreak }
}
