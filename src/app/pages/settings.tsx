import { View, StyleSheet, Text, ScrollView, Pressable } from "react-native";

import { useState } from "react";
import UnexpectedError from "../components/UnexpectedError";
import SettingsTopbar from "../components/SettingsTopbar";
import CheckmarkIcon from "@/assets/svg/checkmark.svg";
import { useSettings } from "@/stores/settingsStore";

export default function Settings() {

    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null);
    const [defaultToNotCompleted, setDefaultToNotCompleted] = useState(false);
    const settings = useSettings();

    const onDefaultToNotCompleted = () => {
        settings.setDefaultToNotCompleted(!settings.defaultToNotCompleted)
    }

    return (
        <>
            <SettingsTopbar />
            <ScrollView style={styles.body} contentContainerStyle={styles.content}>
                <Pressable
                    onPress={onDefaultToNotCompleted}
                    className="flex-row items-center justify-between gap-4 rounded-lg p-3 active:bg-white/10"
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: defaultToNotCompleted }}
                    accessibilityLabel="Default to Not completed tab"
                >
                    <View className="flex-1">
                        <Text className="text-lg font-semibold text-white">
                            Default to "Not completed" tab
                        </Text>
                        <Text className="text-sm text-[#8A8A8A]">
                            Launching the app immediately puts you to "Not completed" tab
                        </Text>
                    </View>
                    <View className="h-8 w-8 items-center justify-center rounded-md border-2 border-white">
                        {settings.defaultToNotCompleted && (
                            <CheckmarkIcon width={18} height={18} color="#FFFFFF" />
                        )}
                    </View>
                </Pressable>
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
