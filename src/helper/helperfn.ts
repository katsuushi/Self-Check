import type { Habit, HabitHistory, HabitOptions, HabitType, HexCalculator, HexValues, ListHabits } from "@/types";

export function localISODate(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}
export const addDaysToISODate = (isoDate: string, days: number) => {
    const [year, month, day] = isoDate.split("-").map(Number);
    const date = new Date(year, month - 1, day, 12);
    date.setDate(date.getDate() + days);
    return localISODate(date);
};

export const isoDateRange = (start: Date = new Date("2026-01-01"), end = new Date()) => {
    const out: string[] = [];
    const d = new Date(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()));
    const last = new Date(Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()));

    while (d <= last) {
        out.push(d.toISOString().slice(0, 10));
        d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
}
export const applyHistoryValue = (
    habitHistory: HabitHistory,
    value: number,
    amount?: number,
    isoDate = localISODate()
): HabitHistory => {
    const history = { ...habitHistory };
    if (value === 1) {
        history[isoDate] = (amount && Number.isFinite(amount) && amount > 0 ? amount : true);
    } else if (value === 0 && isoDate in history) {
        delete history[isoDate];
    } else if (value === 2) {
        history[isoDate] = false;
    }

    return history;
}

const DAY_ROLLOVER_MS = 10_800_000;

const localTimeOfDayMs = (date: Date) =>
    date.getHours() * 3_600_000 +
    date.getMinutes() * 60_000 +
    date.getSeconds() * 1_000 +
    date.getMilliseconds();

export const secondaryTimeISODate = (date = new Date()) => {
    const day = new Date(date);
    if (localTimeOfDayMs(date) <= DAY_ROLLOVER_MS) day.setDate(day.getDate() - 1);
    return localISODate(day);
};

export const timeDifference = (dayB: Date, dayA: Date = new Date()): number => {
    // day A is a day after day B
    if (Number.isNaN(dayB.getTime())) return NaN;
    const toUtcDay = (isoDate: string) => {
        const [year, month, day] = isoDate.split("-").map(Number);
        return Date.UTC(year, month - 1, day);
    };
    return Math.round((toUtcDay(secondaryTimeISODate(dayA)) - toUtcDay(localISODate(dayB))) / 864e5);
};

export const calculateTotalUnits = (frequencyType: HabitType, history: HabitHistory) => {
    if (frequencyType === "yesNo") return Object.keys(history).length;

    let totalUnits = 0;
    for (const date in history) {
        if (typeof history[date] === "number") {
            totalUnits += history[date]
        }
    }
    return Number(totalUnits.toFixed(2))
}

export const isValidISODate = (date: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const d = new Date(date);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
};

export const hexCalculator = (hex: string): HexCalculator => {
    const clean = hex.replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "error";
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);

    const sum = r + g + b;

    if (sum <= 111) return "too_dark";
    if (sum >= 612) return "too_light";
    return "ok";
}

export const getHabitsFromTab = (tab: string, habits: ListHabits[]) => {
    if (tab === "All") return habits;
    let newHabits;
    if (tab === "Completed") {
        newHabits = habits.filter((habit: Habit) =>
            habit.completed === true
        )
    } else if (tab === "Not completed") {
        newHabits = habits.filter((habit: Habit) =>
            habit.completed === false
        )
    }
    return newHabits ? newHabits : habits;
}
