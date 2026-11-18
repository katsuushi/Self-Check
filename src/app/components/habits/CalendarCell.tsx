import { useState } from "react";
import { Pressable, Text } from "react-native";
import DayMarkMenu from "./DayMarkMenu";
import type { CellData, DayStatus } from "@/types";

export const CALENDAR_CELL_SIZE = 28;
export const CALENDAR_GAP = 2;
export const CALENDAR_ROWS = 7;
export const CALENDAR_HEIGHT =
    CALENDAR_ROWS * CALENDAR_CELL_SIZE + (CALENDAR_ROWS - 1) * CALENDAR_GAP;

export default function CalendarCell(props: CellData) {
    const [menuOpen, setMenuOpen] = useState(false);
    const holdsMeasurable =
        typeof props.measurableValue === "number" && props.measurableValue > 0;
    const day = props.date.slice(-2);

    const [year, month, dayNumber] = props.date.split("-").map(Number);
    const dateLabel = year && month && dayNumber
        ? new Date(year, month - 1, dayNumber).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
        })
        : props.date;
    const statusLabel =
        props.status === 1
            ? "Completed"
            : props.status === 2
                ? "Skipped"
                : "Not completed";

    const submitDay = (value: DayStatus, amount?: number) => {
        props.onEditCell(props.date, value, amount)
        setMenuOpen(false)
    }

    return (
        <>
            <Pressable
                onPress={() => setMenuOpen(true)}
                style={{ width: CALENDAR_CELL_SIZE, height: CALENDAR_CELL_SIZE }}
                className={`rounded-sm items-center justify-center active:opacity-60 ${props.status === 1 ? "bg-white" : props.status === 2 ? "bg-[#303030]" : "bg-black"}`}
                accessibilityRole="button"
                accessibilityLabel={`${dateLabel}, ${statusLabel}`}
            >
                <Text className={`text-[9px] leading-none font-semibold ${props.status === 1 ? "text-black" : "text-white"}`}>
                    {day[0] == "0" ? day.slice(-1) : day}
                </Text>
            </Pressable>

            {menuOpen && (
                <DayMarkMenu
                    title={dateLabel}
                    subtitle={statusLabel}
                    habitType={props.habitType}
                    targetGoal={props.targetGoal}
                    initialAmount={props.measurableValue}
                    warning={
                        props.habitType === "yesNo" && holdsMeasurable
                            ? "Warning: This day holds a value back from when the habit was set as measurable. Editing it now will erase the numerical value from this day and the previous total."
                            : undefined
                    }
                    onClose={() => setMenuOpen(false)}
                    onSubmit={submitDay}
                />
            )}
        </>
    )
}
