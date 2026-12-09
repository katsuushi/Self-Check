import { useMemo, useRef, useState } from "react";
import { FlatList, View, Text } from "react-native";
import CalendarCell, { CALENDAR_GAP, CALENDAR_ROWS } from "./CalendarCell";
import type { DayStatus, HabitCalendarProps } from "@/types";
import { isoDateRange } from "@/helper/helperfn";
import { useCurrentDate } from "@/stores/currentDate";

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
    const scrollRef = useRef<FlatList>(null);

    const START = new Date(2026, 0, 1, 12)
    const INIT_COLUMNS = 30;
    const [loadedDays, setLoadedDays] = useState(INIT_COLUMNS * CALENDAR_ROWS);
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
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUNE", "JULY", "AUG", "SEP", "OCT", "NOV", "DEC"]
    const [loadingOlder, setLoadingOlder] = useState(false);
    const cellDates = useMemo(
        () => isoDateRange(startDate, endDate),
        [startDate, endDate],
    );

    const getDayStatus = (date: string): DayStatus => {
        if (!(date in habitHistory)) return 0;
        const value = habitHistory[date];
        if (value === true || typeof value !== "boolean" && value >= habitOptions.targetGoal) return 1;
        if (value === false) return 2;
        return 0;
    }

    const getMeasurableAmount = (date: string) => {
        const value = habitHistory[date];
        return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
    }

    const chunkedData = useMemo(() => {
        const result = [];

        for (let i = 0; i < cellDates.length; i += CALENDAR_ROWS) {
            result.push(cellDates.slice(i, i + CALENDAR_ROWS));
        }

        return result;
    }, [cellDates]);

    const reversedData = useMemo(
        () => [...chunkedData].reverse(),
        [chunkedData],
    );

    const loadOlder = () => {
        if (loadingOlder) return;
        if (startDate.getTime() <= START.getTime()) return;

        setLoadingOlder(true);

        requestAnimationFrame(() => {
            setLoadedDays(days => days + INIT_COLUMNS * CALENDAR_ROWS);
            setLoadingOlder(false)
        })
    }

    return (
        <FlatList
            className="w-[100%]"
            style={{ minHeight: CALENDAR_ROWS * cellSize + (CALENDAR_ROWS - 1) * CALENDAR_GAP + 16 }}
            contentContainerStyle={{ padding: 0, flexDirection: "row", gap: CALENDAR_GAP, marginRight: "auto" }}
            ref={scrollRef}
            onEndReached={loadOlder}
            onEndReachedThreshold={0.5}
            showsHorizontalScrollIndicator={false}
            horizontal
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            windowSize={7}
            updateCellsBatchingPeriod={16}
            removeClippedSubviews={false}
            decelerationRate={0.5}
            getItemLayout={(_, index) => {
                const COLUMN_WIDTH = cellSize + CALENDAR_GAP;
                return {
                    length: COLUMN_WIDTH,
                    offset: COLUMN_WIDTH * index,
                    index,
                };
            }}

            keyExtractor={(_, index) => index.toString()}
            data={reversedData}
            inverted
            renderItem={({ item: columnData }) =>
                <View className="flex">
                    <View className={cellSize > 20 ? `min-h-8` : `min-h-6`}>
                        {columnData.some((dt: string) => dt.slice(8, 10) === "15") && (
                            <>
                                <Text className={`flex align-center justify-center text-center text-white/60 font-bold ${cellSize > 20 ? `text-[8px]` : `text-[6px]`}`}>{months[Number(columnData[0].slice(5, 7)) - 1]}</Text>
                                <Text className={`flex align-center justify-center text-center text-white/60 font-bold ${cellSize > 20 ? `text-[8px]` : `text-[6px]`}`}>{columnData[0].slice(0, 4)}</Text>
                            </>
                        )}

                    </View>
                    <View className="flex min-h-fit align-center justify-center" style={{ gap: CALENDAR_GAP }}>
                        {columnData.map((cellData: string) => (
                            <CalendarCell
                                key={cellData}
                                displaysDate={displaysDate}
                                isClickable={isClickable}
                                cellSize={cellSize}
                                date={cellData}
                                status={getDayStatus(cellData)}
                                oldestDate={oldestDate}
                                createdAt={createdAt}
                                habitOptions={habitOptions}
                                measurableValue={getMeasurableAmount(cellData)}
                                onEditCell={onEditCell}
                            />
                        ))}
                    </View>
                </View>
            }
        />
    );
}
