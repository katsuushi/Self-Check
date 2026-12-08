import type { HabitHistory, HabitOptions, HexCalculator, HexValues } from "@/types";

const hexValues = { a: 10, b: 11, c: 12, d: 13, e: 14, f: 15 }

export function localISODate(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}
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

export const timeDifference = (latestMark: Date): number => {
    if (Number.isNaN(latestMark.getTime())) return NaN;

    const localDay = (d: Date) =>
        Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((localDay(new Date()) - localDay(latestMark)) / 864e5);
};

export const calculateTotalUnits = (history: HabitHistory) => {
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

function isHex(char: string): char is HexValues {
    return /^[a-f]$/.test(char);
}

export const hexCalculator = (hex: string): HexCalculator => {
    if (hex.length != 6) return "error";
    try {
        let sum = 0;
        for (let i = 0; i < 6; i += 2) {
            let v1;
            let v2;
            const hex1 = hex[i] as HexValues
            const hex2 = hex[i + 1] as HexValues
            if (isHex(hex1)) v1 = hexValues[hex1] * 10
            else v1 = Number(hex1) * 10
            if (isHex(hex2)) v2 = hexValues[hex2]
            else v2 = Number(hex2)
            sum += v1 + v2;
        }
        if (sum > 75 && sum < 420) return "ok";
        else if (sum <= 75) return "too_dark";
        else return "too_light";
    } catch {
        return "error";
    }
}
