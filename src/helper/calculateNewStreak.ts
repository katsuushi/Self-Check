import type { EvaluateDate, HabitHistory, HabitOptions, NewStreaks } from "@/types";
import { isValidISODate, localISODate } from "./helperfn";

export const calculateNewStreak = (
    history: HabitHistory,
    options: HabitOptions,
    createdAt: Date,
    currentDate = new Date(),
): NewStreaks => {
    if (Number.isNaN(createdAt.getTime())) throw new Error("The createdAt date is invalid!")

    let runStreak = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let foundCurrent = false;
    const historyDates = Object.keys(history).filter(isValidISODate).sort()
    const start = historyDates[0] ?? localISODate(createdAt)
    const date = new Date(Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()))
    const today = localISODate(date)
    let isoDate: string;

    do {
        isoDate = date.toISOString().slice(0, 10);
        ({ runStreak, currentStreak, bestStreak, foundCurrent } = evaluateDate(options, isoDate, start, today, runStreak, currentStreak, bestStreak, foundCurrent, history));
        date.setUTCDate(date.getUTCDate() - 1)
    } while (isoDate > start)

    return { newStreak: currentStreak, newBestStreak: bestStreak }
}

const evaluateDate = (options: HabitOptions, date: string, start: string, today: string, runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, history: HabitHistory): EvaluateDate => {
    const thisDay = new Date(date)
    const dayOfWeek = thisDay.getDay()
    let checkLog = true;
    if (!options.logDays.includes(dayOfWeek) && options.frequencyType === "specificDays") {
        checkLog = false;
        runStreak += 1
    }
    if (checkLog) {
        // Checking if habit has been logged
        if (date in history) {
            const value = history[date] // The value of current date: False == Skipped, True == Marked, if its a number then we check if value >= target
            // Scenario: Checking if an measurable of yes/no type of value has been passed, if both meet their requirements runStreak += 1
            if (typeof value === "boolean" && history[date] === true || typeof value === "number" && value >= options.targetGoal) runStreak += 1
            // Scenario: Requirements failed, checking if the day HASN'T been skipped
            else if (options.targetGoal != 0 && history[date] !== false) {
                ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
            }
        }
        // Scenario: Habit isn't logged - reset streak
        else {
            ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
        }
    }
    // Scenario: We have to check if current date isn't the last marked one, if it is, before ending the loop assign bestStreak and currentStreak
    if (date === start) {
        if (!foundCurrent) currentStreak = runStreak
        if (runStreak > bestStreak) {
            bestStreak = runStreak
        }
    }

    return { runStreak: runStreak, currentStreak: currentStreak, bestStreak: bestStreak, foundCurrent: foundCurrent }
}
const evaluateDay = (options: HabitOptions, date: string, start: string, today: string, runStreak: number, currentStreak: number, bestStreak: number, foundCurrent: boolean, history: HabitHistory): EvaluateDate => {
    // Checking if habit has been logged
    if (date in history) {
        const value = history[date] // The value of current date: False == Skipped, True == Marked, if its a number then we check if value >= target
        // Scenario: Checking if an measurable of yes/no type of value has been passed, if both meet their requirements runStreak += 1
        if (typeof value === "boolean" && history[date] === true || typeof value === "number" && value >= options.targetGoal) runStreak += 1
        // Scenario: Requirements failed, checking if the day HASN'T been skipped
        else if (options.targetGoal != 0 && history[date] !== false) {
            ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
        }
    }
    // Scenario: Habit isn't logged - reset streak
    else {
        ({ runStreak, currentStreak, bestStreak, foundCurrent } = endRun(runStreak, currentStreak, bestStreak, foundCurrent, date, today))
    }
    // Scenario: We have to check if current date isn't the last marked one, if it is, before ending the loop assign bestStreak and currentStreak
    if (date === start) {
        if (!foundCurrent) currentStreak = runStreak
        if (runStreak > bestStreak) {
            bestStreak = runStreak
        }
    }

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
