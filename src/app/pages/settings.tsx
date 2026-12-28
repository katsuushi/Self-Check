import { View, StyleSheet, Text } from "react-native";
import HabitGallery from "../components/habits/HabitGallery";

import { useCallback, useState } from "react";
import HabitTopbar from "../components/HabitTopbar";
import CreateHabit from "../components/habits/CreateHabit";
import { createHabit } from "@/services/createHabit";
import UnexpectedError from "../components/UnexpectedError";
import SettingsTopbar from "../components/SettingsTopbar";

export default function Settings() {

    const [refreshKey, setRefreshKey] = useState(0);
    const [creating, setCreating] = useState(false);
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null);

    const refetchHabits = useCallback(() => setRefreshKey(key => key + 1), []);

    return (
        <>
            <SettingsTopbar />
            <View style={styles.body}>
                <Text>Hello</Text>
            </View>
            {SpawnExceptionMessage !== null && (
                <UnexpectedError
                    description={SpawnExceptionMessage}
                    onClose={() => setSpawnExceptionMessage(null)}
                />
            )}

        </>

    );
}

const styles = StyleSheet.create({
    body: {
        backgroundColor: "#000",
        width: "100%",
        height: "100%",
    }
})
