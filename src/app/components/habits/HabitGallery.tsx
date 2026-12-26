import { listHabits } from "@/services/listHabits";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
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

const HabitTabContext = createContext("All")

const rowStyles = StyleSheet.create({
    visible: {
        marginBottom: 14,
    },
    hidden: {
        display: "none",
    },
})

const habitKeyExtractor = (habit: ListHabits) => String(habit.id)

function HabitRow({ item, updateUI }: { item: ListHabits, updateUI: () => void }) {
    const activeTab = useContext(HabitTabContext)
    const visible = activeTab === "All"
        || (activeTab === "Completed" ? item.completed : !item.completed)

    return (
        <View style={visible ? rowStyles.visible : rowStyles.hidden}>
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
}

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
                    contentContainerStyle={{ padding: 8, paddingTop: 12, paddingBottom: 160 }}
                >
                    {!loadingHabits && (
                        <HabitTabContext.Provider value={activeTab}>
                            <Sortable.Grid
                                columns={1}
                                rowGap={0}
                                data={habits}
                                keyExtractor={habitKeyExtractor}
                                scrollableRef={scrollRef}
                                activeItemScale={1.025}
                                inactiveItemOpacity={1}
                                dragActivationDelay={300}
                                itemEntering={null}
                                itemExiting={null}
                                itemsLayoutTransitionMode="reorder"
                                sortEnabled={activeTab === "All"}
                                onDragEnd={handleDragEnd}
                                overDrag="none"
                                renderItem={renderHabit}
                            />
                        </HabitTabContext.Provider>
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
