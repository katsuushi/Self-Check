import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Image } from "expo-image";
import type { OverviewStatVisibility, OverviewStatVisibilityMenuProps } from "@/types";

const VISIBILITY_STAT_OPTIONS: { label: string; key: keyof OverviewStatVisibility }[] = [
    { label: "Streak", key: "streak" },
    { label: "Best Streak", key: "bestStreak" },
    { label: "Created At", key: "createdAt" },
    { label: "Total", key: "total" },
];

export default function OverviewStatVisibilityMenu({
    overviewStatVisibility,
    onClose,
    onSave,
}: OverviewStatVisibilityMenuProps) {
    const [selected, setSelected] = useState(overviewStatVisibility);

    const toggleVisibility = (key: keyof OverviewStatVisibility) => {
        setSelected((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <View className="flex-1 items-center justify-center">
                <Pressable
                    className="absolute inset-0 bg-black/60"
                    onPress={onClose}
                />

                <View className="w-[66vw] max-w-md rounded-2xl border border-white/10 bg-[#0a0a0a] p-4">
                    <Text className="text-center text-lg font-bold text-white">
                        Visibility Options
                    </Text>

                    <View className="mt-4 gap-2">
                        {VISIBILITY_STAT_OPTIONS.map((option) => {
                            const isSelected = selected[option.key];

                            return (
                                <Pressable
                                    key={option.key}
                                    onPress={() => toggleVisibility(option.key)}
                                    className="flex-row bg-[#000] items-center gap-4 rounded-lg px-3 py-2 active:bg-white/10"
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: isSelected }}
                                    accessibilityLabel={option.label}
                                >
                                    <View
                                        className={`h-8 w-8 items-center justify-center rounded-md border-2 border-white ${isSelected ? "bg-white" : "bg-[#000]"
                                            }`}
                                    >
                                        <Image
                                            source={
                                                isSelected
                                                    ? require("@/assets/webp/checkmark-black.webp")
                                                    : require("@/assets/webp/checkmark.webp")
                                            }
                                            style={{ width: 16, height: 16 }}
                                        />
                                    </View>
                                    <Text className="text-md text-white">
                                        {option.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    <View className="mt-4 flex-row justify-end">
                        <Pressable
                            onPress={() => onSave(selected)}
                            className="h-12 w-12 items-center justify-center rounded-xl bg-cyan-400 active:bg-cyan-500"
                            accessibilityRole="button"
                            accessibilityLabel="Save visibility options"
                        >
                            <Image
                                source={require("@/assets/webp/checkmark.webp")}
                                style={{ width: 20, height: 20 }}
                            />
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
