import { View, StyleSheet } from "react-native";
import HabitGallery from "../components/habits/HabitGallery";

import { useCallback, useState } from "react";
import HabitTopbar from "../components/HabitTopbar";
import CreateHabit from "../components/habits/CreateHabit";
import { createHabit } from "@/services/createHabit";
import UnexpectedError from "../components/UnexpectedError";

export default function Habits() {

    const [refreshKey, setRefreshKey] = useState(0);
    const [creating, setCreating] = useState(false);
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null);

    const refetchHabits = useCallback(() => setRefreshKey(key => key + 1), []);

    return (
        <>
            <HabitTopbar
                updateUI={refetchHabits}
                toggleCreateHabit={() => setCreating(!creating)}
            />
            <View style={styles.body}>
                <HabitGallery refreshKey={refreshKey} updateUI={refetchHabits} />
            </View>
            {
                creating && (
                    <CreateHabit
                        onClose={() => setCreating(false)}
                        onSave={async ({ title, description, color, habitOptions }) => {
                            const res = await createHabit(
                                title,
                                description,
                                color,
                                habitOptions
                            );
                            if (res.success) {
                                refetchHabits()
                                return true;
                            }
                            setSpawnExceptionMessage(res.error);
                            return false;
                        }}
                    />

                )
            }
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
