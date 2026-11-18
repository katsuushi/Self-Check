import { useMemo, useRef } from "react";
import { ScrollView, View } from "react-native";
import CalendarCell, { CALENDAR_GAP, CALENDAR_ROWS } from "./CalendarCell";
import type { DayStatus, HabitCalendarProps } from "@/types";

const isoDateRange = (start: Date, end = new Date()) => {
    const out: string[] = [];
    const d = new Date(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()));
    const last = new Date(Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()));

    while (d <= last) {
        out.push(d.toISOString().slice(0, 10));
        d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
}

export default function HabitCalendar({
    displaysDate,
    cellSize,
    createdAt,
    habitHistory,
    habitType,
    targetGoal,
    onEditCell,
}: HabitCalendarProps) {
    const cellDates = useMemo(() => isoDateRange(createdAt), [createdAt]);
    const scrollRef = useRef<ScrollView>(null);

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

    return (
        <ScrollView
            className="border-white"
            style={{ height: CALENDAR_ROWS * cellSize + (CALENDAR_ROWS - 1) * CALENDAR_GAP + 16 }}
            contentContainerStyle={{ padding: 0 }}
            ref={scrollRef}
            showsHorizontalScrollIndicator={false}
            horizontal
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
            <View className="min-w-[100%] ml-auto h-full border-2 items-end flex-wrap" style={{ flexDirection: "column", gap: CALENDAR_GAP }}>
                {cellDates.map((d, i) => (
                    <View
                        key={i}
                        style={{ flexDirection: "column", gap: CALENDAR_GAP }}
                    >
                        <CalendarCell
                            key={i}
                            displaysDate={displaysDate}
                            cellSize={cellSize}
                            date={d}
                            status={getDayStatus(d)}
                            habitType={habitType}
                            targetGoal={targetGoal}
                            measurableValue={getMeasurableAmount(d)}
                            onEditCell={onEditCell}
                        />
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}
