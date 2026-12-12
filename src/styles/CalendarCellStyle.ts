import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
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

