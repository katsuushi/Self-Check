import { useMemo, useRef } from "react";
import { FlatList, View, Text } from "react-native";
import CalendarCell, { CALENDAR_GAP, CALENDAR_ROWS } from "./CalendarCell";
import type { DayStatus, HabitCalendarProps } from "@/types";
import { isoDateRange } from "@/helper/helperfn";

export default function HabitCalendar({
    displaysDate,
    cellSize,
    createdAt,
    habitHistory,
    habitType,
    targetGoal,
    onEditCell,
}: HabitCalendarProps) {
    const cellDates = useMemo(() => isoDateRange(), [createdAt]);
    const scrollRef = useRef<FlatList>(null);

    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUNE", "JULY", "AUG", "SEP", "OCT", "NOV", "DEC"]

    const getDayStatus = (date: string): DayStatus => {
        if (!(date in habitHistory)) return 0;
        const value = habitHistory[date];
        if (value === true || typeof value !== "boolean" && value >= targetGoal) return 1;
        if (value === false) return 2;
        return 0;
    }

    const getMeasurableAmount = (date: string) => {
        const value = habitHistory[date];
        return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
    }

    const chunkedCells = (numRows: number) => {
        const result = [];
        for (let i = 0; i < cellDates.length; i += numRows) result.push(cellDates.slice(i, i + numRows));
        return result;
    }
    const chunkedData = chunkedCells(CALENDAR_ROWS);
    const reversedData = useMemo(() => [...chunkedData].reverse(), [chunkedData]);
    return (
        <FlatList
            className="border-white w-[100%]"
            style={{ minHeight: CALENDAR_ROWS * cellSize + (CALENDAR_ROWS - 1) * CALENDAR_GAP + 16}}
            contentContainerStyle={{ padding: 0, flexDirection: "row", gap: CALENDAR_GAP, marginRight: "auto" }}
            ref={scrollRef}
            showsHorizontalScrollIndicator={false}
            horizontal
            initialNumToRender={16}
            maxToRenderPerBatch={16}
            windowSize={5}
            updateCellsBatchingPeriod={16}
            removeClippedSubviews={false}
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
                <View className="flex border-green-500">
                    {columnData.some((dt: string) => dt.slice(8, 10) === "15") && (
                        <View className="h-fit border-blue-500 mb-1">
                            <Text className="flex align-center justify-center text-[8px] text-center text-white/60 font-bold text-wrap border-blue-500">{months[Number(columnData[0].slice(5, 7)) - 1]}</Text>
                            <Text className="flex align-center justify-center text-[8px] text-center text-white/60 font-bold text-wrap border-blue-500">{columnData[0].slice(0, 4)}</Text>
                        </View>
                    )}
                    <View className="flex h-fit align-center mt-auto justify-center border-red-500" style={{ gap: CALENDAR_GAP }}>
                        {columnData.map((cellData: string) => (
                            <CalendarCell
                                key={cellData}
                                displaysDate={displaysDate}
                                cellSize={cellSize}
                                date={cellData}
                                status={getDayStatus(cellData)}
                                habitType={habitType}
                                targetGoal={targetGoal}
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
