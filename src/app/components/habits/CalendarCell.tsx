import { StyleSheet, Text, type TextStyle } from "react-native";
import type { DayStatus, HabitHistoryValue, HabitOptions } from "@/types";

export const CALENDAR_GAP = 2;
export const CALENDAR_ROWS = 7;

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let dateFormatter: Intl.DateTimeFormat | undefined;
try {
    dateFormatter = new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
} catch {
    dateFormatter = undefined;
}
const dateLabelCache = new Map<string, string>();

export const getDateLabel = (date: string) => {
    const cached = dateLabelCache.get(date);
    if (cached !== undefined) return cached;

    const year = Number(date.slice(0, 4));
    const month = Number(date.slice(5, 7));
    const day = Number(date.slice(8, 10));
    const label =
        year && month && day
            ? dateFormatter
                ? dateFormatter.format(new Date(year, month - 1, day))
                : `${SHORT_MONTHS[month - 1]} ${day}, ${year}`
            : date;

    dateLabelCache.set(date, label);
    return label;
};

export const getStatusLabel = (status: DayStatus) =>
    status === 1 ? "Completed" : status === 2 ? "Skipped" : "Not completed";

const WEEKDAY_OFFSETS = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
const getWeekday = (year: number, month: number, day: number) => {
    if (month < 3) year -= 1;
    return (
        (year +
            Math.floor(year / 4) -
            Math.floor(year / 100) +
            Math.floor(year / 400) +
            WEEKDAY_OFFSETS[month - 1] +
            day) %
        7
    );
};

export const resolveDayStatus = (
    value: HabitHistoryValue | undefined,
    targetGoal: number
): DayStatus => {
    if (value === true) return 1;
    if (value === false) return 2;
    if (value !== undefined && value >= targetGoal) return 1;
    return 0;
};

export const resolveMeasurableAmount = (value: HabitHistoryValue | undefined) =>
    typeof value === "number" && Number.isFinite(value) && value > 0
        ? value
        : undefined;

const styles = StyleSheet.create({
    cell: {
        borderRadius: 1.75,
        textAlign: "center",
        textAlignVertical: "center",
        includeFontPadding: false,
        overflow: "hidden",
        fontWeight: "600",
    },
    completed: {
        backgroundColor: "#ffffff",
    },
    skipped: {
        backgroundColor: "#353535",
    },
    needsLog: {
        backgroundColor: "#000000",
    },
    inactive: {
        backgroundColor: "#202020",
    },
    textDefault: {
        color: "#ffffff",
    },
    textCompleted: {
        color: "#000000",
    },
});

const cellStyleCache = new Map<string, TextStyle>();
const getCellStyle = (size: number, fontSize: number) => {
    const key = `${size}:${fontSize}`;
    let style = cellStyleCache.get(key);
    if (!style) {
        style = { width: size, height: size, lineHeight: size, fontSize };
        cellStyleCache.set(key, style);
    }
    return style;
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
    onSelectDate: (date: string) => void;
};

export default function createCalendarCell(props: CalendarCellProps) {
    const day = props.date.slice(-2);

    let showNeedsLog = true;
    if (
        props.habitOptions.frequencyType === "specificDays" &&
        ((props.oldestDate && props.date >= props.oldestDate) ||
            props.date >= props.createdAt)
    ) {
        const year = Number(props.date.slice(0, 4));
        const month = Number(props.date.slice(5, 7));
        const dayNumber = Number(props.date.slice(8, 10));
        showNeedsLog = props.habitOptions.logDays.includes(
            getWeekday(year, month, dayNumber)
        );
    }

    const valueLabel =
        !props.displaysDate && props.measurableValue
            ? props.measurableValue.toFixed(0)
            : "";

    const fontSize = valueLabel.length > 3 ? 6 : 9;

    const background =
        props.status === 1
            ? styles.completed
            : props.status === 2
                ? styles.skipped
                : showNeedsLog
                    ? styles.needsLog
                    : styles.inactive;

    const style = [
        styles.cell,
        getCellStyle(props.cellSize, fontSize),
        background,
        props.status === 1 ? styles.textCompleted : styles.textDefault,
    ];

    const dateLabel = getDateLabel(props.date);
    const statusLabel = getStatusLabel(props.status);

    return (
        <Text
            key={props.date}
            cssInterop={false}
            style={style}
            accessible
            accessibilityRole="button"
            accessibilityLabel={`${dateLabel}, ${statusLabel}`}
            onPress={props.isClickable ? () => props.onSelectDate(props.date) : undefined}
        >
            {props.displaysDate
                ? day[0] == "0" ? day.slice(-1) : day
                : valueLabel || "-"
            }
        </Text>
    );
}
