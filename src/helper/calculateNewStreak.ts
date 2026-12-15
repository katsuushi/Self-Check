import type { EvaluateDate, HabitHistory, HabitOptions, NewStreaks } from "@/types";
import { addDaysToISODate, isValidISODate, localISODate } from "./helperfn";
import { checkEndReached, doesntNeedLogging, endRun, wasMarked, wasSkipped, xDays_GetRequiredDays } from "./streakfn"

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

    if (options.frequencyType === "everyXDays") {
        return calculateEveryXDaysStreak(history, options, firstLog, today);
    }

    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12)
    let runStreak = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let foundCurrent = false;
    let isoDate: string;

    do {
        isoDate = localISODate(date);
        ({ runStreak, currentStreak, bestStreak, foundCurrent } = evaluateDate(options, isoDate, firstLog, today, runStreak, currentStreak, bestStreak, foundCurrent, history));
        date.setDate(date.getDate() - 1)
    } while (isoDate > firstLog)

    return { newStreak: currentStreak, newBestStreak: bestStreak }
}

const calculateEveryXDaysStreak = (history: HabitHistory, options: HabitOptions, firstLog: string, today: string): NewStreaks => {
    const expectedDays = xDays_GetRequiredDays(options, history, options.everyXDaysValue, today, firstLog);
    const expected = new Set(expectedDays);

    let runStreak = 0;
    let runHasMark = false;
    let currentStreak = 0;
    let bestStreak = 0;
    let foundCurrent = false;
    let date = today;

    while (date >= firstLog) {
        // The current day is still in progress, so it cannot add to the streak yet.
        if (date !== today) {
            const marked = wasMarked(date, history, options);

            if (expected.has(date)) {
                if (marked) {
                    runStreak += 1;
                    runHasMark = true;
                } else if (!wasSkipped(history, date)) {
                    // A missed required day ends the run. Days after the miss can
                    // still form the current streak if they contain a mark.
                    if (!foundCurrent) {
                        currentStreak = runHasMark ? runStreak : 0;
                        foundCurrent = true;
                    }
                    if (runHasMark && runStreak > bestStreak) bestStreak = runStreak;

                    runStreak = 0;
                    runHasMark = false;
                }
            } else {
                // Rest days count toward the streak. An extra mark only moves
                // the next required day; it does not count twice.
                runStreak += 1;
                if (marked) runHasMark = true;
            }
        }

        date = addDaysToISODate(date, -1);
    }

    if (!foundCurrent) {
        currentStreak = runHasMark ? runStreak : 0;
    }
    if (runHasMark && runStreak > bestStreak) bestStreak = runStreak;

    return { newStreak: currentStreak, newBestStreak: bestStreak }
}

const evaluateDate = (options: HabitOptions, date: string, firstLog: string, today: string, runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, history: HabitHistory): EvaluateDate => {
    const thisDay = new Date(date)
    const dayOfWeek = thisDay.getDay()
    let checkLog = true;

    if (doesntNeedLogging(date, dayOfWeek, [], options)) {
        checkLog = false;
        if (date !== today) runStreak += 1
    }

    if (checkLog) {
        if (date in history) {
            if (wasMarked(date, history, options)) {
                runStreak += 1;
            }
            else if (!(wasSkipped(history, date))) ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
        }
        else {
            ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today));
        }
    }

    ({ currentStreak, bestStreak } = checkEndReached(currentStreak, bestStreak, runStreak, date, firstLog, today, foundCurrent, options))
    return { runStreak: runStreak, currentStreak: currentStreak, bestStreak: bestStreak, foundCurrent: foundCurrent }
}
