import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Image } from "expo-image";
import { deleteHabit } from "@/services/deleteHabit";
import { updateHabit } from "@/services/editHabit";
import CreateHabit from "../components/habits/CreateHabit";
import OverviewStatVisibilityMenu from "../components/habits/OverviewStatVisibilityMenu";
import type {
    DayStatus,
    HabitData,
    HabitFormValues,
    HabitOverviewParams,
    OverviewStatVisibility,
    OverviewStatVisibilityMenuValues,
} from "@/types";
import HabitCalendar from "../components/habits/HabitCalendar";
import UnexpectedError from "../components/UnexpectedError";
import { editDay } from "@/services/editDay";
import { calculateTotalUnits, isValidISODate, localISODate } from "@/helper/helperfn";
import { DEFAULT_HABIT_OPTIONS, DEFAULT_OVERVIEW_STAT_VISIBILITY, normalizeHabitOptions } from "@/helper/habitOptions";
import { getHabit } from "@/services/getHabit";
import { useCurrentDate } from "@/stores/currentDate";
import { useHabitDataStore } from "@/stores/habitData";
import { xDays_GetRequiredDays } from "@/helper/streakfn";
import { updateOverviewStatVisibility } from "@/services/updateOverviewStatVisibility";
import { updatePrimaryStats } from "@/services/updatePrimaryStats";

const parseOverviewStatVisibility = (value?: string): OverviewStatVisibility => {
    if (!value) return DEFAULT_OVERVIEW_STAT_VISIBILITY;

    try {
        return JSON.parse(value) as OverviewStatVisibility;
    } catch {
        return DEFAULT_OVERVIEW_STAT_VISIBILITY;
    }
}

export default function HabitOverview() {
    const router = useRouter();
    const {
        id,
        title,
        color,
        description,
        streak,
        bestStreak,
        createdAt,
        oldestDate,
        totalUnits,
        overviewStatVisibility: overviewStatVisibilityParam,
    } = useLocalSearchParams<HabitOverviewParams>();

    const [optionsActive, setOptionsActive] = useState(false)
    const [editingHabit, setEditingHabit] = useState(false)
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null)
    const [totalH, setTotalH] = useState(totalUnits ? totalUnits : -1)
    const currentDate = useCurrentDate((s) => s.currentDate)
    const habitId = Number(id)
    const cachedHabit = useHabitDataStore((s) => s.byId[habitId])
    const historyCheckout = cachedHabit?.history ?? {}
    const optionsCheckout = cachedHabit?.options ?? DEFAULT_HABIT_OPTIONS
    const requiredCheckout = cachedHabit?.requiredDays ?? undefined
    const init = useRef(false)
    const [firstDate, setFirstDate] = useState(oldestDate)
    const [habitData, setHabitData] = useState<HabitData>({
        title: title ?? "",
        description: description ?? "",
        color: color ?? "#22d3ee",
        habitOptions: optionsCheckout,
        habitHistory: historyCheckout,
        streak: Number(streak) || 0,
        bestStreak: Number(bestStreak) || 0,
        createdAt: createdAt ? new Date(createdAt) : new Date(),
        requiredDays: requiredCheckout ?? undefined,
    })
    const [overviewStatVisibilityActive, setOverviewStatVisibilityActive] = useState(false)
    const [overviewStatVisibility, setOverviewStatVisibility] = useState<OverviewStatVisibility>(
        () => parseOverviewStatVisibility(overviewStatVisibilityParam)
    );

    const onUpdate = async ({
        title,
        description,
        color,
        habitOptions,
    }: HabitFormValues) => {
        const res = await updateHabit(
            habitId,
            title,
            description,
            color,
            habitOptions
        );
        if (res.success) {
            const normalizedOptions = normalizeHabitOptions(habitOptions);
            useHabitDataStore.getState().setHabit(habitId, {
                history: habitData.habitHistory,
                options: normalizedOptions,
                requiredDays: habitData.requiredDays
            });
            setHabitData((prev) => ({
                ...prev,
                title,
                description,
                color,
                streak: res.data.newStreak,
                bestStreak: res.data.newBestStreak,
                habitOptions: normalizedOptions,
            }));
            return true;
        }

        setSpawnExceptionMessage(res.error);
        return false;
    }

    const onDelete = async () => {
        const res = await deleteHabit(habitId);
        if (res.success) {
            useHabitDataStore.getState().clearHabit(habitId);
            router.replace("/pages/habits");
        } else {
            setSpawnExceptionMessage(res.error);
        }
    }

    const updateCells = useCallback(async (date: string, value: DayStatus, amount?: number) => {
        const res = await editDay(habitId, date, value, amount)
        if (res.success) {
            const normalizedOptions = normalizeHabitOptions(habitData.habitOptions);
            const newRequiredDays = xDays_GetRequiredDays(normalizedOptions, res.data.newHistory, localISODate(new Date()))

            useHabitDataStore.getState().setHabit(habitId, {
                history: res.data.newHistory,
                options: normalizedOptions,
                requiredDays: newRequiredDays
            });
            setHabitData((prev) => ({
                ...prev,
                habitOptions: normalizedOptions,
                habitHistory: res.data.newHistory,
                streak: res.data.newStreak,
                bestStreak: res.data.newBestStreak,
                requiredDays: newRequiredDays
            }))
            setFirstDate(Object.keys(res.data.newHistory).filter(isValidISODate).sort()[0]);
            setTotalH(calculateTotalUnits(habitData.habitOptions.type, res.data.newHistory));
        } else {
            setSpawnExceptionMessage(res.error)
        }
    }, [habitId, habitData.habitOptions])

    const refetchHabit = async () => {
        if (!init.current) {
            init.current = true
            if (useHabitDataStore.getState().byId[habitId]) return
        }
        const res = await getHabit(habitId);
        if (res.success) {
            try {
                const habitOptions = res.data.habitOptions;
                useHabitDataStore.getState().setHabit(habitId, {
                    history: res.data.habitHistory,
                    options: habitOptions,
                    requiredDays: habitData.requiredDays
                })
                setHabitData((prev) => ({
                    ...prev,
                    habitOptions,
                    habitHistory: res.data.habitHistory,
                    streak: res.data.streak,
                    bestStreak: res.data.bestStreak,
                }))
                setTotalH(calculateTotalUnits(res.data.habitOptions.type, res.data.habitHistory))
            } catch (err) {
                setSpawnExceptionMessage("Couldn't update habit data, information might be stale.")
            }
        } else {
            setSpawnExceptionMessage(res.error);
        }
    }

    const createdOn = Number.isNaN(habitData.createdAt.getTime())
        ? "—"
        : habitData.createdAt.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
        });

    useEffect(() => {
        refetchHabit()
    }, [currentDate])

    return (<>
        <View className="flex-1 bg-[#000]">

            <View className="w-full h-14 flex-row items-center justify-between px-4 bg-black">
                <Pressable
                    onPress={() => router.canGoBack() ? router.back() : router.replace("/pages/habits")}
                    className="w-10 h-10 rounded-xl items-center justify-center active:bg-white/10"
                    accessibilityLabel="Go back"
                >
                    <Image style={{ width: 16, height: 16 }} source={require("@/assets/webp/left-arrow.webp")} />
                </Pressable>
                <View className="flex flex-row justify-between gap-x-2 align-center">

                    <Pressable
                        onPress={() => {
                            setOptionsActive(false);
                            setEditingHabit(true);
                        }}
                        className="w-10 h-10 rounded-xl items-center justify-center active:bg-white/10"
                        accessibilityLabel="Edit habit"
                    >
                        <Text className="text-white text-2xl font-bold">✎</Text>
                    </Pressable>


                    <Pressable
                        onPress={() => setOptionsActive(!optionsActive)}
                        className="w-10 h-10 rounded-xl items-center justify-center active:bg-white/10"
                        accessibilityLabel="More options"
                    >
                        <Text className="text-white text-2xl font-bold">⋯</Text>
                    </Pressable>


                </View>
                {
                    optionsActive && (
                        <View style={{ backgroundColor: "#000", borderRadius: 16 }} className="absolute w-40 right-2 top-10 flex z-20">

                            <Pressable
                                onPress={() => {
                                    setOptionsActive(false);
                                    setOverviewStatVisibilityActive(true);
                                }}
                                className="h-12 active:bg-white/10 flex justify-center items-center px-2"
                            >
                                <View pointerEvents="none">
                                    <Text className="text-center text-white text-lg">Visibility options</Text>
                                </View>
                            </Pressable>

                            <Pressable onPress={onDelete} className="h-12 active:bg-white/10 flex justify-center items-center px-2">
                                <View pointerEvents="none">
                                    <Text className="text-center text-white text-lg">Delete habit</Text>
                                </View>
                            </Pressable>

                        </View>
                    )
                }
            </View>
            <View className="min-h-full">

                <ScrollView className="px-8 mt-4 mb-32" contentContainerStyle={{ paddingBottom: 32 }}>

                    <Text className="text-4xl font-bold text-white mt-2">{habitData.title}</Text>

                    <Text className={`text-xl mt-2
                        ${!overviewStatVisibility.streak && !overviewStatVisibility.bestStreak && !overviewStatVisibility.createdAt && !overviewStatVisibility.total ? "" : "mb-8"}`}
                        style={{ color: habitData.color }}>
                        {habitData.description}
                    </Text>

                    <View className="flex-row flex-wrap content-start justify-evenly mb-8 gap-y-4 w-[90%] ml-auto mr-auto">
                        {
                            overviewStatVisibility.streak &&
                            <View className="w-1/3 flex items-center">
                                <View className="flex-row items-center gap-x-2">
                                    <Image
                                        source={require("../../../assets/webp/fire.webp")}
                                        style={{ width: 24, height: 24 }}
                                        contentFit="contain"
                                    />
                                    <Text className="text-2xl font-bold text-white">
                                        {habitData.streak}
                                    </Text>
                                </View>
                                <Text className="text-xs text-white/60 mt-1">
                                    Current Streak
                                </Text>
                            </View>
                        }
                        {
                            overviewStatVisibility.bestStreak &&
                            <View className="w-1/3 flex items-center">
                                <View className="flex-row items-center gap-x-2">
                                    <Image
                                        source={require("../../../assets/webp/medal.webp")}
                                        style={{ width: 24, height: 24 }}
                                        contentFit="contain"
                                    />
                                    <Text className="text-2xl font-bold text-white">
                                        {habitData.bestStreak}
                                    </Text>
                                </View>
                                <Text className="text-xs text-white/60 mt-1">
                                    Best Streak
                                </Text>
                            </View>


                        }
                        {overviewStatVisibility.createdAt &&
                            <View className="w-1/3 flex items-center">
                                <View className="flex-row items-center gap-x-2">
                                    <Image
                                        source={require("../../../assets/webp/calendar.webp")}
                                        style={{ width: 28, height: 28 }}
                                        contentFit="contain"
                                    />
                                    <Text
                                        className="text-xs font-bold text-white"
                                        numberOfLines={1}
                                    >
                                        {createdOn}
                                    </Text>
                                </View>
                                <Text className="text-xs text-white/60 mt-1">
                                    Created
                                </Text>
                            </View>
                        }
                        {overviewStatVisibility.total &&
                            <View className="w-1/3 flex items-center">
                                <View className="flex-row items-center gap-x-2">
                                    <Image
                                        source={require("../../../assets/webp/clock.webp")}
                                        style={{ width: 24, height: 24 }}
                                        contentFit="contain"
                                    />
                                    <Text className="text-2xl font-bold text-white">
                                        {totalH}
                                    </Text>
                                </View>
                                <Text className="text-xs text-white/60 mt-1">
                                    Total
                                </Text>
                            </View>
                        }
                    </View>
                    <View className="h-px bg-white/10 mb-8" />

                    <Text className="text-white text-2xl font-bold mb-4">Completion Log</Text>
                    <HabitCalendar
                        displaysDate={true}
                        isClickable
                        cellSize={32}
                        habitHistory={habitData.habitHistory}
                        oldestDate={firstDate}
                        createdAt={createdAt.slice(0, 10)}
                        habitOptions={habitData.habitOptions}
                        requiredDays={habitData.requiredDays}
                        onEditCell={updateCells}
                    />

                    {habitData.habitOptions.type === "measurable" && (
                        <>
                            <Text className="text-white text-2xl font-bold my-4">Total</Text>
                            <HabitCalendar
                                displaysDate={false}
                                isClickable
                                cellSize={22}
                                habitHistory={habitData.habitHistory}
                                oldestDate={firstDate}
                                createdAt={createdAt.slice(0, 10)}
                                habitOptions={habitData.habitOptions}
                                requiredDays={habitData.requiredDays}
                                onEditCell={updateCells}
                            />

                        </>
                    )}
                </ScrollView>


            </View >
            {optionsActive && <Pressable onPress={() => setOptionsActive(false)} className="absolute inset-0 z-10"></Pressable>
            }

            {
                editingHabit && (
                    <CreateHabit
                        isEditing
                        initialTitle={habitData.title}
                        initialDescription={habitData.description}
                        initialColor={habitData.color}
                        initialOptions={habitData.habitOptions}
                        onClose={() => setEditingHabit(false)}
                        onSave={onUpdate}
                    />
                )
            }

            {
                overviewStatVisibilityActive && (
                    <OverviewStatVisibilityMenu
                        overviewStatVisibility={overviewStatVisibility}
                        primaryStats={habitData.habitOptions.primaryStats}
                        onClose={() => setOverviewStatVisibilityActive(false)}
                        onSave={async ({
                            overviewStatVisibility: nextOverviewStatVisibility,
                            primaryStats: nextPrimaryStats,
                        }: OverviewStatVisibilityMenuValues) => {
                            setOverviewStatVisibility(nextOverviewStatVisibility);
                            setOverviewStatVisibilityActive(false);

                            const normalizedOptions = normalizeHabitOptions({
                                ...habitData.habitOptions,
                                primaryStats: nextPrimaryStats,
                            });
                            setHabitData((prev) => ({
                                ...prev,
                                habitOptions: normalizedOptions,
                            }));
                            useHabitDataStore.getState().setHabit(habitId, {
                                history: habitData.habitHistory,
                                options: normalizedOptions,
                                requiredDays: habitData.requiredDays,
                            });

                            const overviewRes = await updateOverviewStatVisibility(habitId, nextOverviewStatVisibility);
                            if (!overviewRes.success) {
                                setSpawnExceptionMessage(overviewRes.error);
                                return;
                            }

                            const primaryRes = await updatePrimaryStats(habitId, nextPrimaryStats);
                            if (!primaryRes.success) {
                                setSpawnExceptionMessage(primaryRes.error);
                            }
                        }}
                    />
                )
            }

        </View >

        {SpawnExceptionMessage !== null && (
            <UnexpectedError
                description={SpawnExceptionMessage}
                onClose={() => setSpawnExceptionMessage(null)}
            />
        )
        }

    </>
    );
}
