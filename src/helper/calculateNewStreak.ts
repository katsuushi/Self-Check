import type { EvaluateDate, EvaluateDate_EndRun, HabitFrequency, HabitHistory, HabitOptions, NewStreaks } from "@/types";
import { isValidISODate, localISODate } from "./helperfn";

export const calculateNewStreak = (
    history: HabitHistory,
    options: HabitOptions,
    createdAt: Date,
    currentDate = new Date(),
): NewStreaks => {
    if (Number.isNaN(createdAt.getTime())) throw new Error("The createdAt date is invalid!")
    if (options.frequencyType === "everyXDays") process.stdout.write("test init\n")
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
    let everyXDays_expectedLog = firstLog

    do {
        isoDate = localISODate(date);
        ({ runStreak, currentStreak, bestStreak, foundCurrent, everyXDays_expectedLog } = evaluateDate(options, isoDate, firstLog, today, runStreak, currentStreak, bestStreak, foundCurrent, xDaysInterval, everyXDays_expectedLog, history));
        date.setDate(options.frequencyType !== "everyXDays" ? date.getDate() - 1 : date.getDate() + 1)
    } while (options.frequencyType !== "everyXDays" ? isoDate > firstLog : isoDate < today)

    return { newStreak: currentStreak, newBestStreak: bestStreak }
}

const evaluateDate = (options: HabitOptions, date: string, firstLog: string, today: string, runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, xDaysInterval: number, everyXDays_expectedLog: string, history: HabitHistory): EvaluateDate => {
    // Need to build a firstlog to today simulation and build according to that dates that need logging
    // Then its simple as hooking it up into doesntNeedLogging and we can change the iteration logic back
    const thisDay = new Date(date)
    const dayOfWeek = thisDay.getDay()
    let checkLog = true;
    let getNextDate = true;
    if (doesntNeedLogging(date, dayOfWeek, everyXDays_expectedLog, options)) {
        checkLog = false;
        runStreak += 1
    }
    if (checkLog) {
        if (date in history) {
            if (wasMarked(date, history, options)) {
                runStreak += 1;
                ({ everyXDays_expectedLog, getNextDate } = getNextExpectedDate(xDaysInterval, date))
            }
            else if (wasSkipped(history, date) && date === everyXDays_expectedLog) ({ everyXDays_expectedLog, getNextDate } = getNextExpectedDate(xDaysInterval, date))

            else if (!(wasSkipped(history, date))) ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
        }
        else {
            if (getNextDate) ({ everyXDays_expectedLog, getNextDate } = getNextExpectedDate(xDaysInterval, date));
            ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today));
        }
    }
    ({ currentStreak, bestStreak } = checkEndReached(currentStreak, bestStreak, runStreak, date, firstLog, today, foundCurrent, options))
    return { runStreak: runStreak, currentStreak: currentStreak, bestStreak: bestStreak, foundCurrent: foundCurrent, everyXDays_expectedLog: everyXDays_expectedLog }
}

const endRun = (runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, isoDate: string, today: string): EvaluateDate_EndRun => {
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

const doesntNeedLogging = (date: string, dayOfWeek: number, xDays_ExpectedLog: string, options: HabitOptions) => {
    return !options.logDays.includes(dayOfWeek) && options.frequencyType === "specificDays" || date !== xDays_ExpectedLog && options.frequencyType === "everyXDays"
}

const getNextExpectedDate = (xDaysInterval: number, date: string) => {
    const newDate = new Date(date)
    newDate.setDate(newDate.getDate() + xDaysInterval)
    const newExpectedDate = localISODate(newDate);
    return { everyXDays_expectedLog: newExpectedDate, getNextDate: false };
}
