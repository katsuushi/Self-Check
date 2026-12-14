import type { EvaluateDate, EvaluateDate_EndRun, HabitFrequency, HabitHistory, HabitOptions, NewStreaks } from "@/types";
import { isValidISODate, localISODate } from "./helperfn";
import { getNextExpectedDate, xDays_GetRequiredDays, endRun, getStartDate, wasMarked, wasSkipped, checkEndReached, doesntNeedLogging } from "./streakfn"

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
    const requiredDates = xDays_GetRequiredDays(options, history, xDaysInterval, today, firstLog)
    let runStreak = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let foundCurrent = false;
    let isoDate: string;
    let everyXDays_expectedLog = firstLog

    if (options.frequencyType === "everyXDays") {
        process.stdout.write("test init\n")
        process.stdout.write(`Array: ${requiredDates}\n`)

    }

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

