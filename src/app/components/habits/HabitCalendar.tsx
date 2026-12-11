import { useCallback, useMemo, useRef, useState } from "react";
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    View,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
} from "react-native";
import { FlashList, FlashListRef } from "@shopify/flash-list"
import createCalendarCell from "./CalendarCell";
import {
    CALENDAR_GAP,
    CALENDAR_ROWS,
    getDateLabel,
    getStatusLabel,
    resolveDayStatus,
    resolveMeasurableAmount,
} from "./CalendarCell";
import DayMarkMenu from "./DayMarkMenu";
import type { DayStatus, HabitCalendarProps } from "@/types";
import { isoDateRange } from "@/helper/helperfn";
import { useCurrentDate } from "@/stores/currentDate";

const START = new Date(2026, 0, 1, 12);
const MIN_COLUMNS = 10;
const LOAD_COLUMNS = 12;
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUNE", "JULY", "AUG", "SEP", "OCT", "NOV", "DEC"];

export const habitCalendarHeight = (cellSize: number) =>
    CALENDAR_ROWS * cellSize + (CALENDAR_ROWS - 1) * CALENDAR_GAP + 32;

const styles = StyleSheet.create({
    column: {
        marginLeft: 1.5,
        transform: [{ scaleX: -1 }],
    },
    cells: {
        justifyContent: "center",
        gap: CALENDAR_GAP,
    },
    month: {
        textAlign: "center",
        color: "rgba(255, 255, 255, 0.6)",
        fontWeight: "700",
    },
});

const headerHeightCache = new Map<number, { minHeight: number }>();
const getHeaderStyle = (cellSize: number) => {
    const minHeight = cellSize > 20 ? 28 : 21;
    let style = headerHeightCache.get(minHeight);
    if (!style) {
        style = { minHeight };
        headerHeightCache.set(minHeight, style);
    }
    return style;
};

const monthTextStyleCache = new Map<number, { fontSize: number }>();
const getMonthTextStyle = (cellSize: number) => {
    const fontSize = cellSize > 20 ? 8 : 6;
    let style = monthTextStyleCache.get(fontSize);
    if (!style) {
        style = { fontSize };
        monthTextStyleCache.set(fontSize, style);
    }
    return style;
};

type CalendarColumn = {
    key: string;
    dates: string[];
    statuses: DayStatus[];
    amounts: (number | undefined)[];
    showMonth: boolean;
    month: string;
    year: string;
};

export default function HabitCalendar({
    displaysDate,
    isClickable,
    cellSize,
    habitHistory,
    oldestDate,
    createdAt,
    habitOptions,
    onEditCell,
}: HabitCalendarProps) {
    const currentDate = useCurrentDate((s) => s.currentDate)
    const scrollRef = useRef<FlashListRef<CalendarColumn>>(null);

    // Render just enough columns to fill the screen (plus a little), instead of
    // a fixed multi-month window. Older days are appended while scrolling.
    const [loadedDays, setLoadedDays] = useState(() => {
        const { width } = Dimensions.get("window");
        const columnsPerScreen = Math.ceil(width / (cellSize + 4));
        return Math.max(MIN_COLUMNS, columnsPerScreen + 2) * CALENDAR_ROWS;
    });

    const endDate = useMemo(() => {
        return currentDate
            ? new Date(`${currentDate}T12:00:00`)
            : new Date();
    }, [currentDate]);
    const startDate = useMemo(() => {
        const start = new Date(endDate);
        start.setDate(start.getDate() - (loadedDays - 1));
        return start < START ? START : start;
    }, [endDate, loadedDays]);

    const loadingOlder = useRef(false);

    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const onSelectDate = useCallback((date: string) => {
        setSelectedDate(date);
    }, []);

    const cellDates = useMemo(
        () => isoDateRange(startDate, endDate),
        [startDate, endDate],
    );

    const { targetGoal } = habitOptions;

    // Resolve every day once per history change instead of doing it inside
    // each row's render pass.
    const columns = useMemo(() => {
        const result: CalendarColumn[] = [];

        // Anchor columns at the newest day and walk backwards. Chunking from
        // the start date makes the newest week reflow whenever the range is
        // clamped at START (the day count stops being a multiple of 7).
        for (let endIndex = cellDates.length - 1; endIndex >= 0; endIndex -= CALENDAR_ROWS) {
            const startIndex = Math.max(0, endIndex - CALENDAR_ROWS + 1);
            const dates = cellDates.slice(startIndex, endIndex + 1);
            const statuses: DayStatus[] = new Array(dates.length);
            const amounts: (number | undefined)[] = new Array(dates.length);

            for (let j = 0; j < dates.length; j++) {
                const date = dates[j];
                const value = habitHistory[date];

                statuses[j] = resolveDayStatus(value, targetGoal);
                amounts[j] = resolveMeasurableAmount(value);
            }

            const firstDate = dates[0];
            const monthDay = dates.find((date) => date.slice(8, 10) === "15");

            result.push({
                key: firstDate,
                dates,
                statuses,
                amounts,
                showMonth: monthDay !== undefined,
                month: MONTHS[Number(firstDate.slice(5, 7)) - 1],
                year: firstDate.slice(0, 4),
            });
        }

        return result;
    }, [cellDates, habitHistory, targetGoal]);

    const loadOlder = useCallback(() => {
        if (loadingOlder.current) return;
        if (startDate.getTime() <= START.getTime()) return;

        loadingOlder.current = true;

        requestAnimationFrame(() => {
            setLoadedDays(days => days + LOAD_COLUMNS * CALENDAR_ROWS);
            loadingOlder.current = false;
        })
    }, [startDate]);

    // One scroll path for both the virtualized and eager calendars. This avoids
    // FlashList's onEndReached, which can fire once before the user scrolls and
    // then never fire again for short content (the user cannot leave the
    // end-reached zone).
    const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;

        // Ignore the initial position and negative bounce.
        if (contentOffset.x <= 0) return;

        if (
            contentOffset.x + layoutMeasurement.width >=
            contentSize.width - layoutMeasurement.width * 0.5
        ) {
            loadOlder();
        }
    }, [loadOlder]);

    const headerStyle = getHeaderStyle(cellSize);
    const monthTextStyle = getMonthTextStyle(cellSize);

    const renderColumn = useCallback(
        (column: CalendarColumn) => (
            <View key={column.key} cssInterop={false} style={styles.column}>
                <View cssInterop={false} style={headerStyle}>
                    {column.showMonth && (
                        <>
                            <Text cssInterop={false} style={[styles.month, monthTextStyle]}>{column.month}</Text>
                            <Text cssInterop={false} style={[styles.month, monthTextStyle]}>{column.year}</Text>
                        </>
                    )}
                </View>
                <View cssInterop={false} style={styles.cells}>
                    {column.dates.map((date, index) =>
                        createCalendarCell({
                            displaysDate,
                            isClickable,
                            cellSize,
                            date,
                            status: column.statuses[index],
                            oldestDate,
                            createdAt,
                            habitOptions,
                            measurableValue: column.amounts[index],
                            onSelectDate,
                        })
                    )}
                </View>
            </View>
        ),
        [cellSize, displaysDate, isClickable, oldestDate, createdAt, habitOptions, onSelectDate, headerStyle, monthTextStyle]
    );

    const renderItem = useCallback(
        ({ item }: { item: CalendarColumn }) => renderColumn(item),
        [renderColumn]
    );

    const keyExtractor = useCallback((column: CalendarColumn) => column.key, []);

    const listStyle = useMemo(
        () => ({
            width: "100%" as const,
            minHeight: habitCalendarHeight(cellSize),
            transform: [{ scaleX: -1 }],
        }),
        [cellSize]
    );
    const contentStyle = useMemo(() => ({ padding: 0, gap: CALENDAR_GAP }), []);

    const selectedValue = selectedDate !== null ? habitHistory[selectedDate] : undefined;
    const selectedStatus = resolveDayStatus(selectedValue, targetGoal);
    const selectedAmount = resolveMeasurableAmount(selectedValue);

    return (
        <>
            {isClickable ? (
                <FlashList
                    style={listStyle}
                    contentContainerStyle={contentStyle}
                    ref={scrollRef}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                    showsHorizontalScrollIndicator={false}
                    horizontal
                    decelerationRate={0.5}
                    keyExtractor={keyExtractor}
                    data={columns}
                    renderItem={renderItem}
                />
            ) : (
                // The embedded HabitBody calendar is small and expands from a
                // collapsed state. Render it eagerly so the entire grid paints
                // in the same commit instead of FlashList filling the last
                // column after its initial layout pass.
                <ScrollView
                    style={listStyle}
                    contentContainerStyle={contentStyle}
                    showsHorizontalScrollIndicator={false}
                    horizontal
                    decelerationRate={0.5}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                >
                    {columns.map(renderColumn)}
                </ScrollView>
            )}
            {selectedDate !== null && (
                <DayMarkMenu
                    title={getDateLabel(selectedDate)}
                    subtitle={getStatusLabel(selectedStatus)}
                    habitOptions={habitOptions}
                    initialAmount={selectedAmount}
                    warning={
                        habitOptions.type === "yesNo" && selectedAmount !== undefined
                            ? "Warning: This day holds a value back from when the habit was set as measurable. Editing it now will erase the numerical value from this day and the previous total."
                            : undefined
                    }
                    onClose={() => setSelectedDate(null)}
                    onSubmit={(value, amount) => {
                        onEditCell(selectedDate, value, amount);
                        setSelectedDate(null);
                    }}
                />
            )}
        </>
    );
}
