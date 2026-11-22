import { useRouter } from "expo-router"
import { Pressable, Text, View } from "react-native";
import { Image } from "expo-image";
import { useState } from "react"
import DayMarkMenu from "./DayMarkMenu";
import UnexpectedError from "../UnexpectedError";
import { editPastDay } from "@/services/editPastDay";
import { onMarkHabit } from "@/services/onMarkHabit"
import { calculateTotalUnits, localISODate } from "@/helper/helperfn";
import type { DayStatus, HabitBodyProps } from "@/types";
import { useFlagsStore } from "@/stores/habitData";
import HabitCalendar from "./HabitCalendar";
import { Background } from "expo-router/build/react-navigation";

export default function HabitBody({
    id,
    title,
    color,
    description,
    completed,
    streak,
    bestStreak,
    habitType,
    targetGoal,
    createdAt,
    habitHistory,
    updateUI
}: HabitBodyProps) {

    const router = useRouter();
    const [markMenuOpen, setMarkMenuOpen] = useState(false);
    const [displayCalendar, setDisplayCalendar] = useState(false);
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null);
    const todayHistoryValue = habitHistory[localISODate()];
    const initialMeasurableAmount = typeof todayHistoryValue === "number" && Number.isFinite(todayHistoryValue) && todayHistoryValue > 0
        ? todayHistoryValue
        : undefined;

    const openMeasurableMark = () => {
        setMarkMenuOpen(true);
    }

    const submitMark = async (value: DayStatus, amount?: number) => {
        const res = await editPastDay(id, localISODate(), value, amount);
        setMarkMenuOpen(false);
        if (res.success) {
            updateUI();
        } else {
            setSpawnExceptionMessage(res.error);
        }
    }

    const onMark = async () => {
        if (habitType === "measurable") {
            openMeasurableMark();
            return;
        }
        const res = await onMarkHabit(id, completed ? 0 : 1)
        if (res.success && typeof res.data === "object") {
            updateUI();
        } else if (!res.success) {
            setSpawnExceptionMessage(res.error);
        }
    }

    const onOverview = () => {
        useFlagsStore.getState().setFlags(habitHistory)
        router.push({
            pathname: '/pages/habitoverview',
            params: {
                id: id,
                title: title,
                color: color,
                description: description,
                completed: String(completed),
                streak: streak,
                bestStreak: bestStreak,
                habitType: habitType,
                targetGoal: String(targetGoal),
                createdAt: createdAt.toISOString(),
                habitHistory: JSON.stringify(habitHistory),
                totalUnits: (habitType === "measurable" ? calculateTotalUnits(habitHistory) : -1)
            }
        })
    }

    const bgColor = `bg-[${color}]`


    return (
        <View>
            <View className={`flex-row items-center justify-between gap-3 bg-black p-4 border-l-4 ${displayCalendar ? 'rounded-none' : "rounded-xl"}`} style={{ borderLeftColor: color }}>
                <Pressable onPress={onOverview} className="flex-1 flex-row gap-x-4 min-w-0 items-center">
                    <Text className="text-2xl font-semibold text-white text-center line-clamp-1 max-w-[55vw]">{title}</Text>

                    <Text className="text-2xl font-semibold text-white truncate text-center">{streak}</Text>
                </Pressable>
                <View className="flex-row items-center gap-2">
                    <Pressable
                        onPress={onMark}
                        style={
                            !completed ? undefined : { backgroundColor: color }
                        }
                        className={`w-10 h-10 rounded-full flex items-center justify-center
                            `}
                        accessibilityLabel={
                            habitType === "measurable"
                                ? "Open measurable mark menu"
                                : completed
                                    ? "Mark incomplete"
                                    : "Mark complete"
                        }
                    >
                        <View pointerEvents="none">
                            <Image style={{ width: 16, height: 16 }} source={require("@/assets/images/checkmark.png")} />
                        </View>
                    </Pressable>

                    <Pressable onPress={() => setDisplayCalendar(!displayCalendar)} className="w-10 rounded-full h-10 items-center justify-center active:bg-white/10" accessibilityLabel={displayCalendar ? "Arrow pointing up" : "Arrow pointing down"}>
                        <Image style={{ width: 12, height: 12 }} source={displayCalendar ? require('@/assets/images/arrow-up.png') : require('@/assets/images/arrow-down.png')}></Image>
                    </Pressable>

                    <Pressable onPress={onOverview} className="w-10 rounded-full h-10 items-center justify-center active:bg-white/10" accessibilityLabel="Edit habit">
                        <Image style={{ width: 16, height: 16 }} source={require("@/assets/images/dots.png")} />
                    </Pressable>
                </View>
            </View>

            {markMenuOpen && (
                <DayMarkMenu
                    title={title}
                    habitType={habitType}
                    targetGoal={targetGoal}
                    initialAmount={initialMeasurableAmount}
                    onClose={() => setMarkMenuOpen(false)}
                    onSubmit={submitMark}
                />
            )}

            {
                displayCalendar && (

                    <View className={`w-full min-h-32 px-8 border-l-4`} style={{ borderColor: color }}>

                        <HabitCalendar
                            displaysDate
                            isClickable={false}
                            cellSize={16}
                            habitHistory={habitHistory}
                            habitType={habitType}
                            targetGoal={targetGoal}
                            onEditCell={() => console.log("hello world")}
                        />

                    </View>

                )
            }
            {SpawnExceptionMessage !== null && (
                <UnexpectedError
                    description={SpawnExceptionMessage}
                    onClose={() => setSpawnExceptionMessage(null)}
                />
            )}
        </View>
    );
}
