import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import ColorPicker, { DEFAULT_COLOR } from "../ColorPicker";
import HabitTypeSelect from "./HabitTypeSelect";
import FrequencySelect from "./FrequencySelect";
import SpecificDaysMenu from "./SpecificDaysMenu";
import StreakCalculationSelect from "./StreakCalculationSelect";
import { StreakCalculationType } from "@/types";
import { DEFAULT_HABIT_OPTIONS, DEFAULT_HABIT_FREQUENCY, DEFAULT_HABIT_TYPE, DEFAULT_STREAK_TYPE, DEFAULT_OVERVIEW_STAT_VISIBILITY, DEFAULT_PRIMARY_STATS } from "@/helper/habitOptions";
import type { CreateHabitProps, HabitFrequency, HabitType, HabitWeekday } from "@/types";

export default function CreateHabit({
    isEditing = false,
    initialTitle = "",
    initialDescription = "",
    initialColor = DEFAULT_COLOR,
    initialOptions = DEFAULT_HABIT_OPTIONS,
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
    const [frequency, setFrequency] = useState<HabitFrequency>(initialOptions.frequencyType ?? DEFAULT_HABIT_FREQUENCY);
    const [everyXDaysValue, setEveryXDaysValue] = useState(initialOptions.everyXDaysValue ? String(initialOptions.everyXDaysValue) : "")
    const [logDays, setLogDays] = useState<HabitWeekday[]>(
        (initialOptions.logDays ?? []).filter(
            (day): day is HabitWeekday => day >= 0 && day <= 6
        )
    )
    const [streakCalculation, setStreakCalculation] = useState<StreakCalculationType>(initialOptions.streakCalculationType ?? DEFAULT_STREAK_TYPE)
    const [daysMenuOpen, setDaysMenuOpen] = useState(false)
    const canSave = title.trim().length > 0 && (habitType !== "measurable" || Number(target) !== 0 && Number.isFinite(Number(target))) && (frequency !== "everyXDays" || Number(everyXDaysValue) > 0 && Number(everyXDaysValue) < 8) && (frequency !== "specificDays" || logDays.length !== 0);
    const currentFrequency = initialOptions.frequencyType ?? DEFAULT_HABIT_FREQUENCY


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
                everyXDaysValue: Number(everyXDaysValue),
                logDays: logDays,
                streakCalculationType: streakCalculation,
                overviewStatVisibility: initialOptions.overviewStatVisibility ?? DEFAULT_OVERVIEW_STAT_VISIBILITY,
                primaryStats: initialOptions.primaryStats ?? DEFAULT_PRIMARY_STATS,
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

                    {frequency === "everyXDays" && (
                        <View className="w-24">
                            <Text className="text-xs text-white/90 font-bold uppercase mb-2">
                                Amount
                            </Text>
                            <TextInput
                                value={everyXDaysValue}
                                onChangeText={(text) => {
                                    setEveryXDaysValue(text.replace(/[^1-9.]/g, ""))
                                }
                                }
                                placeholder="1-7"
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
                                onPress={() => setDaysMenuOpen(true)}
                                className="h-14 items-center justify-center rounded-xl bg-[#000] active:bg-white/10"
                                accessibilityRole="button"
                                accessibilityLabel="Choose specific days"
                            >
                                <Image
                                    source={require("@/assets/webp/dots.webp")}
                                    style={{ width: 16, height: 16 }}
                                />
                            </Pressable>
                        </View>
                    )}
                </View>
                {isEditing && frequency !== currentFrequency && (
                    <Text className="color-red-500 px-2">Warning: Editing the frequency type after creating the habit is not supported and will result in a full streak and best streak recalculation.</Text>
                )}
                {(frequency === "everyXDays" || frequency === "specificDays") && (
                    <View className="mt-4">
                        <StreakCalculationSelect
                            value={streakCalculation}
                            onChange={setStreakCalculation}
                        />
                    </View>
                )}
            </View>

            {daysMenuOpen && (
                <SpecificDaysMenu
                    selectedDays={logDays}
                    onClose={() => setDaysMenuOpen(false)}
                    onSave={(days) => {
                        setLogDays(days);
                        setDaysMenuOpen(false);
                    }}
                />
            )}
        </View>
    );
}
