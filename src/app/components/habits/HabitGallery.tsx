import { listHabits } from "@/services/listHabits";
import { normalizeHabitOptions } from "@/helper/habitOptions";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import HabitBody from "./HabitBody";
import { useFocusEffect } from "expo-router";
import type { ListHabits, HabitDisplayProps } from "@/types";
import UnexpectedError from "../UnexpectedError";
import { useCurrentDate } from "@/stores/currentDate";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useAnimatedRef } from "react-native-reanimated"
import Sortable from "react-native-sortables"
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useStartupStore } from "@/stores/startup";
import HabitTabs, { TABS } from "./HabitTabs";
import { getHabitsFromTab } from "@/helper/helperfn";
export default function HabitGallery(props: HabitDisplayProps) {
    const [habits, setHabits] = useState<ListHabits[]>([])
    const [activeTab, setActiveTab] = useState("All")
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null)
    const [loadingHabits, setLoadingHabits] = useState<Boolean>(true);
    const isFirstRender = useRef(true)
    const currentDate = useCurrentDate((state) => state.currentDate)
    const scrollRef = useAnimatedRef<Animated.ScrollView>()
    const markContentMounted = useStartupStore((state) => state.markContentMounted)

    const getHabits = useCallback(async () => {
        const res = await listHabits()
        const order: number[] = JSON.parse((await AsyncStorage.getItem("habitOrder")) ?? '[]')
        const rank = (id: number) => { const i = order.indexOf(id); return i === -1 ? Infinity : i }
        if (res.success) {
            res.data.sort((a, b) => rank(a.id) - rank(b.id))
            setHabits(res.data)
            setLoadingHabits(false)
        }
        else setSpawnExceptionMessage(res.error)
    }, [])

    const activeHabits = getHabitsFromTab(activeTab, habits)

    const onSwitchTab = (tab: string) => {
        if (!TABS.includes(tab)) return;
        setActiveTab(tab);
    }

    const incrementRefreshKey = () => {
        props.updateUI()
    }


    useFocusEffect(
        useCallback(() => {
            void getHabits()
        }, [getHabits])
    )

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }
        void getHabits()
    }, [props.refreshKey, currentDate, getHabits])

    useEffect(() => {
        if (!loadingHabits) markContentMounted()
    }, [loadingHabits, markContentMounted])


    const renderHabit = ({ item }: any) => (
        <HabitBody
            key={item.id}
            id={item.id}
            title={item.title}
            description={item.description ?? undefined}
            color={item.color}
            completed={item.completed}
            streak={item.streak}
            bestStreak={item.bestStreak}
            habitOptions={item.habitOptions}
            createdAt={item.createdAt}
            habitHistory={item.habitHistory}
            needsLogging={item.needsLogging}
            requiredDays={item.requiredDays ?? undefined}
            updateUI={incrementRefreshKey}
        />
    )

    const HabitGrid = memo(function HabitGrid() {
        return (
            <GestureHandlerRootView style={{ flex: 1 }}>
                <Animated.ScrollView
                    ref={scrollRef}
                    contentContainerStyle={{ padding: 8, paddingTop: 12, paddingBottom: 160 }}
                >
                    {!loadingHabits &&
                        (activeTab === "All" ? (
                            <Sortable.Grid
                                columns={1}
                                rowGap={14}
                                data={activeHabits}
                                keyExtractor={(habit) => String(habit.id)}
                                scrollableRef={scrollRef}
                                activeItemScale={1.025}
                                inactiveItemOpacity={1}
                                dragActivationDelay={300}
                                itemEntering={null}
                                itemExiting={null}
                                onDragEnd={({ data }) => {
                                    setHabits(data)
                                    AsyncStorage.setItem("habitOrder", JSON.stringify(data.map(habit => habit.id)))
                                }}
                                overDrag="none"
                                renderItem={renderHabit}
                            />
                        )
                            : (
                                <View className="w-full gap-[14px]">
                                    {activeHabits.map((item) => renderHabit({ item }))}
                                </View>
                            ))
                    }
                </Animated.ScrollView>
            </GestureHandlerRootView >
        )
    })

    return (
        <>
            <HabitTabs
                activeTab={activeTab}
                onSwitch={onSwitchTab}
            />
            <HabitGrid />
            {SpawnExceptionMessage !== null && (
                <UnexpectedError
                    description={SpawnExceptionMessage}
                    onClose={() => setSpawnExceptionMessage(null)}
                />
            )
            }
        </>
    )
}
