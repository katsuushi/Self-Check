import type { HabitFrequency, HabitOptions, HabitType, HabitWeekday, StreakCalculationType, OverviewStatVisibility, PrimaryStat } from "@/types";

export const DEFAULT_HABIT_TYPE: HabitType = "yesNo";
export const DEFAULT_HABIT_FREQUENCY: HabitFrequency = "everyday";
export const DEFAULT_STREAK_TYPE: StreakCalculationType = "phantom";
export const DEFAULT_OVERVIEW_STAT_VISIBILITY: OverviewStatVisibility = {
    streak: true,
    bestStreak: true,
    total: true,
    createdAt: true,
};
export const DEFAULT_PRIMARY_STATS: PrimaryStat[] = ["streak"];
const VALID_PRIMARY_STATS: PrimaryStat[] = ["streak", "bestStreak", "total"];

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
            "Choose which days of the week this habit should be marked.",
    },

    {
        label: "Every X Days",
        value: "everyXDays",
        description:
            "Log this habit every X days. If you log a day not needing one, the reset interval will be reset.",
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

export const STREAK_CALCULATION_OPTIONS: { label: string; value: StreakCalculationType; description: string }[] = [
    {
        label: "Phantom",
        value: "phantom",
        description: "Rest days are automatically counted towards the streak",
    },
    {
        label: "Only Marked",
        value: "onlyMarked",
        description: "Only days marked count towards the streak",
    },
];

export const DEFAULT_HABIT_OPTIONS: HabitOptions = {
    type: DEFAULT_HABIT_TYPE,
    targetGoal: 0,
    frequencyType: DEFAULT_HABIT_FREQUENCY,
    everyXDaysValue: 0,
    logDays: [],
    streakCalculationType: DEFAULT_STREAK_TYPE,
    overviewStatVisibility: { ...DEFAULT_OVERVIEW_STAT_VISIBILITY },
    primaryStats: [...DEFAULT_PRIMARY_STATS],
};

export const normalizeHabitType = (type: unknown): HabitType =>
    type === "measurable" ? "measurable" : "yesNo";

export const normalizeHabitFrequency = (frequency: unknown): HabitFrequency =>
    frequency === "everyXDays" || frequency === "specificDays" || frequency === "everyday"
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

const normalizeStreakType = (streakType: unknown): StreakCalculationType => {
    if (!streakType || streakType === "phantom") return "phantom"
    else return "onlyMarked";
}

const normalizeOverviewStatVisibility = (overviewStatVisibility: unknown): OverviewStatVisibility => {
    const value = typeof overviewStatVisibility === "object" && overviewStatVisibility !== null
        ? overviewStatVisibility as Partial<OverviewStatVisibility>
        : {};

    return {
        streak: typeof value.streak === "boolean" ? value.streak : true,
        bestStreak: typeof value.bestStreak === "boolean" ? value.bestStreak : true,
        total: typeof value.total === "boolean" ? value.total : true,
        createdAt: typeof value.createdAt === "boolean" ? value.createdAt : true,
    };
};

const normalizePrimaryStats = (primaryStats: unknown): PrimaryStat[] => {
    if (!Array.isArray(primaryStats)) return [...DEFAULT_PRIMARY_STATS];
    if (primaryStats.length === 0) return [];

    const isValid = primaryStats.every((stat) =>
        VALID_PRIMARY_STATS.includes(stat as PrimaryStat)
    );

    return isValid ? [...primaryStats] as PrimaryStat[] : [...DEFAULT_PRIMARY_STATS];
};

// Used as a runtime guard for invalid habitOptions values
export const normalizeHabitOptions = (options: HabitOptions): HabitOptions => {
    const type = options.type;
    const target = Number(options?.targetGoal);
    const everyXDaysValue = Number(options?.everyXDaysValue);

    return {
        type: normalizeHabitType(type),
        targetGoal: Number.isFinite(target) ? target : 1,
        frequencyType: normalizeHabitFrequency(options?.frequencyType),
        everyXDaysValue: Number.isFinite(everyXDaysValue) ? everyXDaysValue : 2,
        logDays: normalizeLogDays(options?.logDays),
        streakCalculationType: normalizeStreakType(options?.streakCalculationType),
        overviewStatVisibility: normalizeOverviewStatVisibility(options?.overviewStatVisibility),
        primaryStats: normalizePrimaryStats(options?.primaryStats),
    };
};

export const migrateHabitOptions = (options: Record<string, unknown>): HabitOptions => {
    const targetGoal = Number(options.targetGoal);
    const everyXDaysValue = Number(options.everyXDaysValue);

    return {
        type: normalizeHabitType(options.type ?? options.habitType),
        targetGoal: Number.isFinite(targetGoal) ? targetGoal : 0,
        frequencyType: normalizeHabitFrequency(options.frequencyType),
        everyXDaysValue: Number.isFinite(everyXDaysValue) && everyXDaysValue > 0 ? everyXDaysValue : 1,
        logDays: normalizeLogDays(options.logDays),
        streakCalculationType: normalizeStreakType(options.streakCalculationType),
        overviewStatVisibility: normalizeOverviewStatVisibility(options.overviewStatVisibility),
        primaryStats: normalizePrimaryStats(options.primaryStats),
    };
};
