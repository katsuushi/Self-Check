import { listHabits } from "@/services/listHabits";
import { createContext, memo, useCallback, useContext, useEffect, useRef, useState } from "react";
import HabitBody from "./HabitBody";
import { useFocusEffect } from "expo-router";
import type { ListHabits, HabitDisplayProps } from "@/types";
import UnexpectedError from "../UnexpectedError";
import { useCurrentDate } from "@/stores/currentDate";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useAnimatedRef } from "react-native-reanimated"
import Sortable from "react-native-sortables"
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useStartupStore } from "@/stores/startup";
import HabitTabs, { TABS } from "./HabitTabs";
import { useSettings } from "@/stores/settingsStore";
import { localISODate } from "@/helper/helperfn";

const HabitRow = memo(function HabitRow({ item, updateUI }: { item: ListHabits, updateUI: () => void }) {
    return (
        <View style={rowStyles.visible}>
            <HabitBody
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
                updateUI={updateUI}

            />
        </View>
    )
})

const rowStyles = StyleSheet.create({
    visible: { marginBottom: 14 },
    hidden: { display: "none" },
    offscreen: { position: "absolute", top: 0, left: 0, right: 0, opacity: 0 },
})

export default function HabitGallery(props: HabitDisplayProps) {
    const [habits, setHabits] = useState<ListHabits[]>([])
    const [activeTab, setActiveTab] = useState(useSettings().defaultToNotCompleted ? "Not completed" : "All")
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null)
    const [loadingHabits, setLoadingHabits] = useState<Boolean>(true);
    const isFirstRender = useRef(true)
    const currentDate = useCurrentDate((state) => state.currentDate)
    const scrollRef = useAnimatedRef<Animated.ScrollView>()
    const markContentMounted = useStartupStore((state) => state.markContentMounted)
    const showAll = activeTab === "All"
    const showCompleted = activeTab === "Completed"
    const showNotCompleted = !showAll && !showCompleted

    const renderRows = (completed: boolean) =>
        habits
            .filter(h => {
                if (completed)
                    return Boolean(h.completed) === completed ||
                        !h.needsLogging
                else
                    return Boolean(h.completed) === completed &&
                        h.needsLogging
            })
            .map(item => <HabitRow key={item.id} item={item} updateUI={props.updateUI} />)

    const getHabits = useCallback(async () => {
        const res = await listHabits()
        const order: number[] = JSON.parse((await AsyncStorage.getItem("habitOrder")) ?? '[]')
        const rank = (id: number) => { const i = order.indexOf(id); return i === -1 ? Infinity : i }
        if (res.success) {
            res.data.sort((a, b) => rank(a.id) - rank(b.id))
            console.log(res.data)
            setHabits(res.data)
            setLoadingHabits(false)
        }
        else setSpawnExceptionMessage(res.error)
    }, [])

    const onSwitchTab = (tab: string) => {
        if (!TABS.includes(tab) || tab === activeTab) return;
        setActiveTab(tab);
    }

    const handleDragEnd = useCallback(({ data }: { data: ListHabits[] }) => {
        setHabits(data)
        AsyncStorage.setItem("habitOrder", JSON.stringify(data.map(habit => habit.id)))
    }, [])

    const renderHabit = useCallback(({ item }: { item: ListHabits }) => (
        <HabitRow key={item.id} item={item} updateUI={props.updateUI} />
    ), [props.updateUI])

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

    return (
        <>
            <HabitTabs
                activeTab={activeTab}
                onSwitch={onSwitchTab}
            />
            <GestureHandlerRootView style={{ flex: 1 }}>
                <Animated.ScrollView
                    ref={scrollRef}
                    contentContainerStyle={{ padding: 8, paddingTop: 12, paddingBottom: 180 }}
                >
                    {!loadingHabits && (
                        <View>
                            <View
                                collapsable={false}
                                style={showAll ? undefined : rowStyles.offscreen}
                                pointerEvents={showAll ? "auto" : "none"}
                                accessibilityElementsHidden={!showAll}
                                importantForAccessibility={showAll ? "auto" : "no-hide-descendants"}
                            >
                                <Sortable.Grid
                                    columns={1}
                                    rowGap={0}
                                    data={habits}
                                    keyExtractor={(habit) => String(habit.id)}
                                    scrollableRef={scrollRef}
                                    activeItemScale={1.025}
                                    inactiveItemOpacity={1}
                                    dragActivationDelay={300}
                                    itemEntering={null}
                                    itemExiting={null}
                                    itemsLayoutTransitionMode="reorder"
                                    onDragEnd={handleDragEnd}
                                    overDrag="none"
                                    renderItem={renderHabit}
                                    sortEnabled={showAll}
                                />
                            </View>

                            <View style={showCompleted ? undefined : rowStyles.hidden}>
                                {renderRows(true)}
                            </View>
                            <View style={showNotCompleted ? undefined : rowStyles.hidden}>
                                {renderRows(false)}
                            </View>
                        </View>
                    )}
                </Animated.ScrollView>
            </GestureHandlerRootView >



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
