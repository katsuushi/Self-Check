import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import DayMarkMenu from "./DayMarkMenu";
import type { CellData, DayStatus } from "@/types";
import { todayNeedsLogging } from "@/helper/logfn";

export const CALENDAR_GAP = 2;
export const CALENDAR_ROWS = 7;

export default function CalendarCell(props: CellData) {
    const calendar_cell_size = props.cellSize
    const [menuOpen, setMenuOpen] = useState(false);
    const holdsMeasurable =
        typeof props.measurableValue === "number" && props.measurableValue > 0;
    const day = props.date.slice(-2);
    let showNeedsLog = true;
    if (
        props.oldestDate &&
        (props.date >= props.oldestDate &&
            props.habitOptions.frequencyType === "specificDays")
        ||
        (props.date >= props.createdAt &&
            props.habitOptions.frequencyType === "specificDays")
    ) {
        showNeedsLog = todayNeedsLogging(props.habitOptions, props.date);
    }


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
                : "Not completed"

    const submitDay = (value: DayStatus, amount?: number) => {
        props.onEditCell(props.date, value, amount)
        setMenuOpen(false)
    }

    return (
        <>
            <Pressable
                onPress={() => {
                    if (props.isClickable) setMenuOpen(true)
                }}
                style={[
                    { width: calendar_cell_size, height: calendar_cell_size },
                    props.status === 1 ? { backgroundColor: "#ffffff" } : props.status === 2 ? { backgroundColor: "#303030" } : showNeedsLog ? { backgroundColor: "#000000" } : { backgroundColor: "#151515" }
                ]}
                className={`rounded-sm items-center justify-center `}
                accessibilityRole="button"
                accessibilityLabel={`${dateLabel}, ${statusLabel}`}
            >
                <Text className={`leading-none text-center font-semibold ${props.status === 1 ? "text-black" : "text-white"} ${props.measurableValue && !props.displaysDate && String(props.measurableValue.toFixed(0)).length > 3 ? `text-[6px]` : `text-[9px]`}`}>
                    {props.displaysDate ?
                        day[0] == "0" ? day.slice(-1) : day
                        :
                        props.measurableValue ? props.measurableValue.toFixed(0) : "-"
                    }
                </Text>
            </Pressable >

            {menuOpen && (
                <DayMarkMenu
                    title={dateLabel}
                    subtitle={statusLabel}
                    habitOptions={props.habitOptions}
                    initialAmount={props.measurableValue}
                    warning={
                        props.habitOptions.type === "yesNo" && holdsMeasurable
                            ? "Warning: This day holds a value back from when the habit was set as measurable. Editing it now will erase the numerical value from this day and the previous total."
                            : undefined
                    }
                    onClose={() => setMenuOpen(false)}
                    onSubmit={submitDay}
                />
            )
            }
        </>
    )
}
