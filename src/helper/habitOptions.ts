import type { HabitFrequency, HabitOptions, HabitType, HabitWeekday } from "@/types";

export const DEFAULT_HABIT_TYPE: HabitType = "yesNo";
export const DEFAULT_HABIT_FREQUENCY: HabitFrequency = "everyday";

export const HABIT_TYPE_OPTIONS: { label: string; value: HabitType; description: string }[] = [
    {
        label: "Yes/No",
        value: "yesNo",
        description:
            "You can only mark the habit as completed/not completed.",
    },
    {
        label: "Measurable",
        value: "measurable",
        description:
            `You input a target value and the amount you've done each day, e.g. target is 10 pages/day, each day you input the number of pages you read. Habit is marked as "completed" when the input is equal or greater to the target value.`,
    },
];

export const HABIT_FREQUENCY_OPTIONS: { label: string; value: HabitFrequency; description: string }[] = [
    {
        label: "Everyday",
        value: "everyday",
        description:
            "Log this habit everyday, without exceptions.",
    },

    {
        label: "Specific days",
        value: "specificDays",
        description:
            "Choose which days of the week this habit should be done.",
    },

    {
        label: "Amount",
        value: "amount",
        description:
            "Choose how much times per week should this habit be done (Days where you do not need to do the habit will be highlighted).",
    },
];

export const HABIT_WEEKDAYS: { label: string; value: HabitWeekday }[] = [
    { label: "Monday", value: 1 },
    { label: "Tuesday", value: 2 },
    { label: "Wednesday", value: 3 },
    { label: "Thursday", value: 4 },
    { label: "Friday", value: 5 },
    { label: "Saturday", value: 6 },
    { label: "Sunday", value: 0 },
];

export const DEFAULT_HABIT_OPTIONS: HabitOptions = {
    type: DEFAULT_HABIT_TYPE,
    targetGoal: 0,
    frequencyType: DEFAULT_HABIT_FREQUENCY,
    frequencyAmount: 0,
    logDays: [],
};

export const normalizeHabitType = (type: unknown): HabitType =>
    type === "measurable" ? "measurable" : "yesNo";

export const normalizeHabitFrequency = (frequency: unknown): HabitFrequency =>
    frequency === "amount" || frequency === "specificDays" || frequency === "everyday"
        ? frequency
        : DEFAULT_HABIT_FREQUENCY;

const normalizeLogDays = (days: unknown): number[] => {
    if (!Array.isArray(days)) return [];

    return Array.from(new Set(
        days.filter((day): day is number =>
            typeof day === "number" && Number.isInteger(day) && day >= 0 && day <= 6
        )
    ));
};

// Used as a runtime guard for invalid habitOptions values
export const normalizeHabitOptions = (options: HabitOptions): HabitOptions => {
    const type = options.type;
    const target = Number(options?.targetGoal);
    const frequencyAmount = Number(options?.frequencyAmount);

    return {
        type: normalizeHabitType(type),
        targetGoal: Number.isFinite(target) ? target : 0,
        frequencyType: normalizeHabitFrequency(options?.frequencyType),
        frequencyAmount: Number.isFinite(frequencyAmount) ? frequencyAmount : 0,
        logDays: normalizeLogDays(options?.logDays),
    };
};

export const migrateHabitOptions = (options: Record<string, unknown>): HabitOptions => {
    const targetGoal = Number(options.targetGoal);
    const frequencyAmount = Number(options.frequencyAmount);

    return {
        type: normalizeHabitType(options.type ?? options.habitType),
        targetGoal: Number.isFinite(targetGoal) ? targetGoal : 0,
        frequencyType: normalizeHabitFrequency(options.frequencyType),
        frequencyAmount: Number.isFinite(frequencyAmount) && frequencyAmount > 0 ? frequencyAmount : 1,
        logDays: normalizeLogDays(options.logDays),
    };
};
