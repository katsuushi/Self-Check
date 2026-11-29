import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import ColorPicker, { DEFAULT_COLOR } from "../ColorPicker";
import HabitTypeSelect, { DEFAULT_HABIT_TYPE } from "./HabitTypeSelect";
import FrequencySelect, { DEFAULT_HABIT_FREQUENCY } from "./FrequencySelect";
import type { CreateHabitProps, HabitFrequency, HabitType } from "@/types";

export default function CreateHabit({
    isEditing = false,
    initialTitle = "",
    initialDescription = "",
    initialColor = DEFAULT_COLOR,
    initialOptions = { type: DEFAULT_HABIT_TYPE, targetGoal: 0, frequencyType: DEFAULT_HABIT_FREQUENCY, frequencyAmount: 0, logDays: [] },
    onClose,
    onSave,
}: CreateHabitProps) {
    const [title, setTitle] = useState(initialTitle);
    const [description, setDescription] = useState(initialDescription);
    const [color, setColor] = useState(initialColor);
    const [habitType, setHabitType] = useState<HabitType>(
        initialOptions.type === "measurable" ? "measurable" : DEFAULT_HABIT_TYPE
    );
    const [target, setTarget] = useState(initialOptions.targetGoal ? String(initialOptions.targetGoal) : "");
    const [frequency, setFrequency] = useState<HabitFrequency>(DEFAULT_HABIT_FREQUENCY);
    const [frequencyAmount, setFrequencyAmount] = useState(0)
    const [logDays, setLogDays] = useState([])
    const canSave = title.trim().length > 0 && (habitType !== "measurable" || Number(target) !== 0);

    const save = async () => {
        if (!canSave) return;
        const targetGoal = Number(target) || 0;
        const success = await onSave({
            title,
            description,
            color,
            habitOptions: {
                type: habitType,
                targetGoal: targetGoal,
                frequencyType: frequency,
                frequencyAmount: frequencyAmount,
                logDays: logDays
            },
        });
        if (success) onClose();
    };

    return (
        <View className="absolute inset-0 items-center justify-center">
            <Pressable className="absolute inset-0 bg-black/50" onPress={onClose} />

            <View className="w-[85vw] rounded-3xl bg-black p-4">
                <View className="h-10 flex-row items-center justify-between">
                    <Text className="text-4xl text-white font-bold">
                        {isEditing ? "Edit Habit" : "Add Habit"}
                    </Text>
                    <Pressable
                        disabled={!canSave}
                        onPress={save}
                        className="h-10 w-10 flex justify-center align-center rounded-md active:bg-white/20"
                    >
                        <Text
                            className={
                                canSave
                                    ? "text-4xl text-cyan-400 font-bold text-center"
                                    : "text-4xl text-white/30 font-bold text-center"
                            }
                        >
                            ✓
                        </Text>
                    </Pressable>
                </View>

                <View className="mt-5 flex-row gap-4">
                    <View className="flex-1">
                        <Text className="text-xs text-white/90 font-bold uppercase mb-2">
                            Habit Title
                        </Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            placeholder="e.g. Drink water"
                            placeholderTextColor="#6b7280"
                            className="h-14 rounded-xl bg-[#000] px-4 py-4 text-base text-white"
                        />
                    </View>

                    <View className="w-16">
                        <ColorPicker value={color} onChange={setColor} />
                    </View>
                </View>


                <Text className="text-xs text-white/90 font-bold uppercase mt-4 mb-2">
                    Description
                </Text>
                <TextInput
                    value={description}
                    onChangeText={setDescription}
                    placeholder="..."
                    placeholderTextColor="#6b7280"
                    multiline
                    textAlignVertical="top"
                    className="h-28 rounded-xl bg-[#000] px-4 py-3 text-base text-white"
                />


                <View className="mt-4 flex-row gap-4">
                    <View className="flex-1">
                        <HabitTypeSelect value={habitType} onChange={setHabitType} />
                    </View>

                    {habitType === "measurable" && (
                        <View className="w-24">
                            <Text className="text-xs text-white/90 font-bold uppercase mb-2">
                                Target
                            </Text>
                            <TextInput
                                value={target}
                                onChangeText={(text) =>
                                    setTarget(text.replace(/[^0-9.]/g, ""))
                                }
                                placeholder="25, 32"
                                placeholderTextColor="#6b7280"
                                keyboardType="decimal-pad"
                                className="h-14 rounded-xl bg-[#000] px-4 text-base text-white"
                            />
                        </View>
                    )}
                </View>

                <View className="mt-4 flex-row gap-4">
                    <View className="flex-1">
                        <FrequencySelect value={frequency} onChange={setFrequency} />
                    </View>

                    {frequency === "amount" && (
                        <View className="w-24">
                            <Text className="text-xs text-white/90 font-bold uppercase mb-2">
                                Amount
                            </Text>
                            <TextInput
                                value={String(frequencyAmount)}
                                onChangeText={(text) =>
                                    setFrequencyAmount(Number(text.replace(/[^0-9.]/g, "")))
                                }
                                placeholder="1, 2"
                                placeholderTextColor="#6b7280"
                                keyboardType="decimal-pad"
                                className="h-14 rounded-xl bg-[#000] px-4 text-base text-white"
                            />
                        </View>
                    )}

                    {frequency === "specificDays" && (
                        <View className="w-24">
                            <Text className="text-xs text-white/90 font-bold uppercase mb-2">
                                Days
                            </Text>
                            <Pressable
                                className="h-14 items-center justify-center rounded-xl bg-[#000] active:bg-white/10"
                                accessibilityRole="button"
                                accessibilityLabel="Choose specific days"
                            >
                                <Image
                                    source={require("@/assets/images/dots.png")}
                                    style={{ width: 16, height: 16 }}
                                />
                            </Pressable>
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
}
