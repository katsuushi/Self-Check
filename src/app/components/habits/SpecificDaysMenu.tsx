import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Image } from "expo-image";
import type { HabitWeekday, SpecificDaysMenuProps } from "@/types";
import { HABIT_WEEKDAYS } from "@/helper/habitOptions";

export default function SpecificDaysMenu({
    selectedDays,
    onClose,
    onSave,
}: SpecificDaysMenuProps) {
    const [selected, setSelected] = useState<HabitWeekday[]>(selectedDays);
    const canSave = selected.length > 0;

    const toggleDay = (day: HabitWeekday) => {
        setSelected((prev) =>
            prev.includes(day)
                ? prev.filter((selectedDay) => selectedDay !== day)
                : [...prev, day]
        );
    };

    const save = () => {
        if (!canSave) return;
        const orderedDays = HABIT_WEEKDAYS
            .filter((day) => selected.includes(day.value))
            .map((day) => day.value);
        onSave(orderedDays);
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
                        Specific days
                    </Text>

                    <View className="mt-4 gap-2">
                        {HABIT_WEEKDAYS.map((day) => {
                            const isSelected = selected.includes(day.value);

                            return (
                                <Pressable
                                    key={day.value}
                                    onPress={() => toggleDay(day.value)}
                                    className={`flex-row bg-[#151515] items-center gap-4 rounded-lg px-3 py-2 active:bg-white/10 ${isSelected ? "bg-white/10" : ""
                                        }`}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: isSelected }}
                                    accessibilityLabel={day.label}
                                >
                                    <Image
                                        source={require("@/assets/images/checkmark.png")}
                                        style={{ width: 16, height: 16, opacity: isSelected ? 1 : 0.25 }}
                                    />
                                    <Text className="text-base text-white">
                                        {day.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    <View className="mt-4 flex-row justify-end">
                        <Pressable
                            disabled={!canSave}
                            onPress={save}
                            className={`h-12 w-12 items-center justify-center rounded-xl ${canSave ? "bg-cyan-400 active:bg-cyan-500" : "bg-white/10"
                                }`}
                            accessibilityRole="button"
                            accessibilityLabel="Save selected days"
                        >
                            <Image
                                source={require("@/assets/images/checkmark.png")}
                                style={{ width: 20, height: 20, opacity: canSave ? 1 : 0.25 }}
                            />
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
