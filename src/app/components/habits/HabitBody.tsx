import { useRouter } from "expo-router"
import { Pressable, Text, View } from "react-native";
import { useState, useCallback, useEffect } from "react"
import DayMarkMenu from "./DayMarkMenu";
import UnexpectedError from "../UnexpectedError";
import { editDay } from "@/services/editDay";
import { getOverviewStatVisibility } from "@/services/getOverviewStatVisibility";
import { calculateTotalUnits, hexCalculator, isValidISODate, localISODate } from "@/helper/helperfn";
import { DEFAULT_OVERVIEW_STAT_VISIBILITY } from "@/helper/habitOptions";
import type { DayStatus, HabitBodyProps, OverviewStatVisibility, PrimaryStat } from "@/types";
import { useHabitDataStore } from "@/stores/habitData";
import HabitCalendar from "./HabitCalendar";
import PrimaryImage from "../PrimaryImage";
import { habit } from "@/db/schema";
import HBStat from "./HBStat";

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
    const [overviewStatVisibility, setOverviewStatVisibility] = useState<OverviewStatVisibility>(
        habitOptions.overviewStatVisibility ?? DEFAULT_OVERVIEW_STAT_VISIBILITY
    );
    const [oldestDate] = useState(Object.keys(habitHistory).filter(isValidISODate).sort()[0])
    const noopEditCell = useCallback(() => { }, []);
    const todayHistoryValue = habitHistory[localISODate()];
    const initialMeasurableAmount = typeof todayHistoryValue === "number" && Number.isFinite(todayHistoryValue) && todayHistoryValue > 0
        ? todayHistoryValue
        : undefined;
    const totalUnits = calculateTotalUnits(habitOptions.type, habitHistory)
    const isoCreatedAt = createdAt.toISOString()
    const isTooLight = hexCalculator(color.slice(1, 7)) === "too_light" ? true : false
    const isTooDark = hexCalculator(color.slice(1, 7)) === "too_dark" ? true : false

    useEffect(() => {
        (async () => {
            const res = await getOverviewStatVisibility(id);
            if (res.success) setOverviewStatVisibility(res.data);
            else setSpawnExceptionMessage(res.error);
        })();
    }, [id]);

    useEffect(() => {
        setOverviewStatVisibility(habitOptions.overviewStatVisibility);
    }, [
        habitOptions.overviewStatVisibility.streak,
        habitOptions.overviewStatVisibility.bestStreak,
        habitOptions.overviewStatVisibility.total,
        habitOptions.overviewStatVisibility.createdAt,
    ]);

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
                totalUnits: totalUnits,
                overviewStatVisibility: JSON.stringify(overviewStatVisibility),
            }
        })
    }

    return (
        <View className="">
            <View className={`px-[0.9rem] flex-row items-center justify-between gap-4 bg-black border-l-4 ${displayCalendar ? 'rounded-none' : "rounded-lg"}`} style={{ height: 60, borderLeftColor: color }}>
                <Pressable onPress={onOverview} className="flex-1 h-[100%] flex-row justify-start min-w-0 items-center ">
                    <Text
                        numberOfLines={1}
                        style={{ maxWidth: "80%" }}
                        className={`${title.length > 20 ? "text-lg" : "text-xl"} font-semibold text-white`}
                    >
                        {title}
                    </Text>
                    {
                        habitOptions.primaryStats.map((value: PrimaryStat) => (
                            <HBStat
                                key={value}
                                stat={
                                    value
                                }
                                value={
                                    value === "streak" ? streak :
                                        value === "bestStreak" ? bestStreak :
                                            value === "total" && totalUnits
                                }
                            />
                        ))
                    }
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
                                isTooLight && completed ? <PrimaryImage name="checkmarkBlack" priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} />
                                    :
                                    needsLogging ? <PrimaryImage name="checkmark" priority="high" cachePolicy="memory-disk" style={{ width: 16, height: 16 }} />
                                        : completed ? <PrimaryImage name="checkmark" priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} />
                                            :
                                            <PrimaryImage name="checkmarkGrayed" priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} />

                            }
                        </View>
                    </Pressable>

                    <Pressable onPress={() => setDisplayCalendar(!displayCalendar)} className="w-10 rounded-lg h-10 items-center justify-center active:bg-white/10" accessibilityLabel={displayCalendar ? "Arrow pointing up" : "Arrow pointing down"}>
                        <PrimaryImage name={displayCalendar ? "arrowUp" : "arrowDown"} priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 12, height: 12 }} />
                    </Pressable>

                    <Pressable onPress={onOverview} className="w-10 rounded-lg h-10 items-center justify-center active:bg-white/10" accessibilityLabel="Edit habit">
                        <PrimaryImage name="dots" priority="high" transition={0} cachePolicy="memory-disk" style={{ width: 16, height: 16 }} />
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
