import { useRouter } from "expo-router"
import { Pressable, Text, View } from "react-native";
import { Image } from "expo-image";
import { useState, useCallback } from "react"
import DayMarkMenu from "./DayMarkMenu";
import UnexpectedError from "../UnexpectedError";
import { editDay } from "@/services/editDay";
import { calculateTotalUnits, hexCalculator, isValidISODate, localISODate } from "@/helper/helperfn";
import type { DayStatus, HabitBodyProps } from "@/types";
import { useHabitDataStore } from "@/stores/habitData";
import HabitCalendar from "./HabitCalendar";
import { getPrimaryImage } from "@/helper/primaryImages";

export default function HabitBody({
    id,
    title,
    color,
    description,
    completed,
    streak,
    bestStreak,
    habitOptions,
    createdAt,
    habitHistory,
    needsLogging,
    requiredDays,
    updateUI
}: HabitBodyProps) {

    const router = useRouter();
    const [markMenuOpen, setMarkMenuOpen] = useState(false);
    const [displayCalendar, setDisplayCalendar] = useState(false);
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null);
    const [oldestDate] = useState(Object.keys(habitHistory).filter(isValidISODate).sort()[0])
    const noopEditCell = useCallback(() => { }, []);
    const todayHistoryValue = habitHistory[localISODate()];
    const initialMeasurableAmount = typeof todayHistoryValue === "number" && Number.isFinite(todayHistoryValue) && todayHistoryValue > 0
        ? todayHistoryValue
        : undefined;
    const totalUnits = calculateTotalUnits(habitHistory)
    const isoCreatedAt = createdAt.toISOString()
    const isTooLight = hexCalculator(color.slice(1, 7)) === "too_light" ? true : false
    const isTooDark = hexCalculator(color.slice(1, 7)) === "too_dark" ? true : false

    const openMeasurableMark = () => {
        setMarkMenuOpen(true);
    }

    const setStore = () => {
        useHabitDataStore.getState().setHabit(id, {
            history: habitHistory,
            options: habitOptions,
            requiredDays: requiredDays,
        });
    }

    const submitMark = async (value: DayStatus, amount?: number) => {
        const res = await editDay(id, localISODate(), value, amount);
        setMarkMenuOpen(false);
        if (res.success) {
            updateUI();
        } else {
            setSpawnExceptionMessage(res.error);
        }
    }

    const onMark = async () => {
        if (habitOptions.type === "measurable") {
            openMeasurableMark();
            return;
        }
        const res = await editDay(id, localISODate(), completed ? 0 : 1)
        if (res.success) {
            updateUI();
        } else {
            setSpawnExceptionMessage(res.error);
        }
    }

    const onOverview = () => {
        setStore();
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
                createdAt: isoCreatedAt,
                oldestDate: oldestDate,
                totalUnits: totalUnits
            }
        })
    }

    return (
        <View>
            <View className={`flex-row items-center justify-between gap-4 bg-black p-[0.9rem] border-l-4 ${displayCalendar ? 'rounded-none' : "rounded-lg"}`} style={{ borderLeftColor: color }}>
                <Pressable onPress={onOverview} className="flex-1 flex-row justify-start gap-x-4 min-w-0 items-center ">
                    <Text
                        numberOfLines={1}
                        style={{ maxWidth: "80%" }}
                        className={`${title.length > 20 ? "text-lg" : "text-xl"}  self-start font-semibold text-white`}
                    >
                        {title}
                    </Text>
                    <Text className="text-xl font-semibold text-white truncate text-center">{streak}</Text>
                </Pressable>
                <View className="flex-row items-center gap-2">
                    <Pressable
                        onPress={onMark}
                        style={
                            completed ? isTooDark ? { "backgroundColor": "#303030" } : { backgroundColor: color } : needsLogging ? undefined : { "backgroundColor": "#101010" }

                        }
                        className={`w-10 h-10 rounded-lg flex items-center justify-center
                            `}
                        accessibilityLabel={
                            habitOptions.type === "measurable"
                                ? "Open measurable mark menu"
                                : completed
                                    ? "Mark incomplete"
                                    : "Mark complete"
                        }
                    >
                        <View pointerEvents="none">
                            {
                                isTooLight && completed ? <Image priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} source={getPrimaryImage("checkmarkBlack")} />
                                    :
                                    needsLogging ? <Image priority="high" cachePolicy="memory-disk" style={{ width: 16, height: 16 }} source={getPrimaryImage("checkmark")} />
                                        : completed ? <Image priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} source={getPrimaryImage("checkmark")} />
                                            :
                                            <Image priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} source={getPrimaryImage("checkmarkGrayed")} />

                            }
                        </View>
                    </Pressable>

                    <Pressable onPress={() => setDisplayCalendar(!displayCalendar)} className="w-10 rounded-lg h-10 items-center justify-center active:bg-white/10" accessibilityLabel={displayCalendar ? "Arrow pointing up" : "Arrow pointing down"}>
                        <Image priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 12, height: 12 }} source={getPrimaryImage(displayCalendar ? "arrowUp" : "arrowDown")}></Image>
                    </Pressable>

                    <Pressable onPress={onOverview} className="w-10 rounded-lg h-10 items-center justify-center active:bg-white/10" accessibilityLabel="Edit habit">
                        <Image priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} source={getPrimaryImage("dots")} />
                    </Pressable>
                </View>
            </View>

            {
                markMenuOpen && (
                    <DayMarkMenu
                        title={title}
                        habitOptions={habitOptions}
                        initialAmount={initialMeasurableAmount}
                        onClose={() => setMarkMenuOpen(false)}
                        onSubmit={submitMark}
                    />
                )
            }

            {
                displayCalendar && (
                    <View className={`w-full min-h-32 px-8 border-l-4`} style={{ borderColor: color }}>
                        <HabitCalendar
                            displaysDate
                            isClickable={false}
                            cellSize={16}
                            habitHistory={habitHistory}
                            oldestDate={oldestDate}
                            createdAt={localISODate(createdAt)}
                            habitOptions={habitOptions}
                            requiredDays={requiredDays}
                            onEditCell={noopEditCell}
                        />
                    </View>
                )
            }
            {
                SpawnExceptionMessage !== null && (
                    <UnexpectedError
                        description={SpawnExceptionMessage}
                        onClose={() => setSpawnExceptionMessage(null)}
                    />
                )
            }
        </View >
    );
}
