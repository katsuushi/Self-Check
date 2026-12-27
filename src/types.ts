// Database
// true = completed, false = skipped, number = measurable value, missing key = not completed
export type HabitHistory = Record<string, HabitHistoryValue>;
export type HabitHistoryValue = boolean | number;
export type DayStatus = 0 | 1 | 2;
export type HabitType = "yesNo" | "measurable";
export type HabitFrequency = "everyXDays" | "specificDays" | "everyday";
export type HabitWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type StreakCalculationType = "phantom" | "onlyMarked";
export type PrimaryStat = "streak" | "bestStreak" | "total";
export type OverviewStatVisibility = {
    streak: boolean;
    bestStreak: boolean;
    total: boolean;
    createdAt: boolean;
};
export type HabitOptions = {
    type: HabitType;
    targetGoal: number;
    frequencyType: HabitFrequency;
    everyXDaysValue: number;
    logDays: Array<number>
    streakCalculationType: StreakCalculationType;
    overviewStatVisibility: OverviewStatVisibility;
    primaryStats: Array<PrimaryStat>;
};
export type HabitRow = typeof import("@/db/schema").habit.$inferSelect;
export type Habit = HabitRow;

// Service results
export type ReturnData<T> =
    | { success: true; data: T }
    | { success: false; error: string };

export type Success =
    | { success: true }
    | { success: false; error: string };

export type Result =
    | { success: true; data: Object | string }
    | { success: false; error: string };

export type ReturnFromEditDay =
    | { success: true; data: { newStreak: number; newBestStreak: number; newHistory: HabitHistory } }
    | { success: false; error: string }

export type ListHabits = Habit & {
    needsLogging: boolean;
    requiredDays: Array<string> | undefined;
}

export type EditHabit =
    | { success: true; data: { newStreak: number, newBestStreak: number } }
    | { success: false; error: string };


// Habit form / modals
export type HabitFormValues = {
    title: string;
    description: string;
    color: string;
    habitOptions: HabitOptions;
};

export type CreateHabitProps = {
    isEditing?: boolean;
    initialTitle?: string;
    initialDescription?: string;
    initialColor?: string;
    initialOptions?: HabitOptions;
    onClose: () => void;
    onSave: (values: HabitFormValues) => Promise<boolean> | boolean;
};

export type ColorPickerProps = {
    value: string;
    onChange: (color: string) => void;
    label?: string;
};

export type HabitTypeSelectProps = {
    value: HabitType;
    onChange: (value: HabitType) => void;
    label?: string;
};

export type FrequencySelectProps = {
    value: HabitFrequency;
    onChange: (value: HabitFrequency) => void;
    label?: string;
};

export type SpecificDaysMenuProps = {
    selectedDays: HabitWeekday[];
    onClose: () => void;
    onSave: (days: HabitWeekday[]) => void;
};

export type OverviewStatVisibilityTab = "overview" | "primary";
export type OverviewStatVisibilityMenuValues = {
    overviewStatVisibility: OverviewStatVisibility;
    primaryStats: Array<PrimaryStat>;
};
export type OverviewStatVisibilityMenuProps = {
    overviewStatVisibility: OverviewStatVisibility;
    primaryStats: Array<PrimaryStat>;
    onClose: () => void;
    onSave: (values: OverviewStatVisibilityMenuValues) => void;
};

export type DayMarkMenuProps = {
    title: string;
    subtitle?: string;
    habitOptions: HabitOptions;
    initialAmount?: number;
    warning?: string;
    onClose: () => void;
    onSubmit: (value: DayStatus, amount?: number) => void | Promise<void>;
};

export type FirstTimePopupProps = {
    onClose: () => void;
};

export type UnexpectedErrorProps = {
    description: string;
    onClose: () => void;
};

export type AddHabitProps = {
    updateUI: () => void;
    toggleCreateHabit: () => void;
};

// Habit list / cards
export type HabitBodyProps = {
    id: number;
    title: string;
    color: string;
    description?: string | null;
    completed: boolean;
    streak: number;
    bestStreak: number;
    habitOptions: HabitOptions;
    createdAt: Date;
    habitHistory: HabitHistory;
    needsLogging: boolean;
    requiredDays: Array<string> | undefined;
    updateUI: () => void;
};

export type HabitDisplayProps = {
    refreshKey: number;
    updateUI: () => void;
};

// Habit overview
export type HabitData = {
    title: string;
    description: string;
    color: string;
    habitOptions: HabitOptions;
    habitHistory: HabitHistory;
    streak: number;
    bestStreak: number;
    createdAt: Date;
    totalUnits?: number;
    requiredDays: Array<string> | undefined;
};

export type HabitOverviewParams = {
    id: string;
    title: string;
    color: string;
    description?: string;
    completed: string;
    streak: string;
    bestStreak: string;
    habitOptions?: string;
    createdAt: string;
    oldestDate: string;
    totalUnits?: string;
    overviewStatVisibility?: string;
};

// Calendar
export type HabitCalendarProps = {
    displaysDate: boolean;
    isClickable: boolean;
    cellSize: number;
    habitHistory: HabitHistory;
    oldestDate: string;
    createdAt: string;
    habitOptions: HabitOptions;
    requiredDays: Array<string> | undefined;
    onEditCell: (date: string, value: DayStatus, amount?: number) => void;
};

export type CalendarCellProps = {
    displaysDate: boolean;
    isClickable: boolean;
    cellSize: number;
    date: string;
    status: DayStatus;
    oldestDate: string;
    createdAt: string;
    habitOptions: HabitOptions;
    measurableValue?: number;
    requiredDays: Array<string> | undefined;
    onSelectDate: (date: string) => void;
};

export type CalendarColumn = {
    key: string;
    dates: string[];
    statuses: DayStatus[];
    amounts: (number | undefined)[];
    showMonth: boolean;
    month: string;
    year: string;
};

export type NewStreaks = {
    newStreak: number;
    newBestStreak: number;
}

export type EvaluateDate = {
    runStreak: number;
    currentStreak: number;
    bestStreak: number;
    foundCurrent: boolean;
}

export type EvaluateDate_EndRun = {
    runStreak: number;
    currentStreak: number;
    bestStreak: number;
    foundCurrent: boolean;
}

export type HexCalculator = "too_dark" | "too_light" | "ok" | "error";
export type HexValues = "a" | "b" | "c" | "d" | "e" | "f";
