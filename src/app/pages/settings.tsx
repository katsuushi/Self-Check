import { View, StyleSheet, Text, ScrollView, Pressable } from "react-native";
import { useState } from "react";
import UnexpectedError from "../components/UnexpectedError";
import SettingsTopbar from "../components/settings/SettingsTopbar";
import { useSettings } from "@/stores/settingsStore";
import Option from "../components/settings/Option";

export default function Settings() {

    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null);
    const [defaultToNotCompleted, setDefaultToNotCompleted] = useState(false);
    const settings = useSettings();

    const onDefaultToNotCompleted = () => {
        settings.setDefaultToNotCompleted(!settings.defaultToNotCompleted)
    }

    const options = [
        {
            title: "Default to \"Not completed\" tab",
            description: "Launching the app immediately puts you to \"Not completed\" tab",
            value: settings.defaultToNotCompleted,
            onTick: onDefaultToNotCompleted
        }
    ]

    return (
        <>
            <SettingsTopbar />
            <ScrollView style={styles.body} contentContainerStyle={styles.content}>
                {
                    options.map((option) => (
                        <Option
                            key={option.title}
                            title={option.title}
                            description={option.description}
                            value={option.value}
                            onTick={option.onTick}
                        />
                    ))
                }
            </ScrollView>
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
        flex: 1,
    },
    content: {
        padding: 8,
    }
})
