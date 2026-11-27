import type { HabitOptions, HabitType } from "@/types";

export const DEFAULT_HABIT_OPTIONS: HabitOptions = {
    type: "yesNo",
    targetGoal: 0,
};

type RawHabitOptions = Partial<HabitOptions> & {
    // Older rows may have stored the habit type under its previous column name.
    habitType?: unknown;
};

export const normalizeHabitType = (type: unknown): HabitType =>
    type === "measurable" ? "measurable" : "yesNo";

export const normalizeHabitOptions = (options?: RawHabitOptions | null): HabitOptions => {
    const type = options?.type ?? options?.habitType;
    const target = Number(options?.targetGoal);

    return {
        type: normalizeHabitType(type),
        targetGoal: Number.isFinite(target) ? target : 0,
    };
};

export const parseHabitOptions = (value?: string | null): HabitOptions => {
    if (!value) return DEFAULT_HABIT_OPTIONS;

    try {
        return normalizeHabitOptions(JSON.parse(value) as RawHabitOptions);
    } catch {
        return DEFAULT_HABIT_OPTIONS;
    }
};
