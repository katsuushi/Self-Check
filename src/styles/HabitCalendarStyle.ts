import { StyleSheet } from "react-native";
import { CALENDAR_GAP } from "@/app/components/habits/CalendarCell";
export const styles = StyleSheet.create({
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

