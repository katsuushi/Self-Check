import { listHabits } from "@/services/listHabits";
import { normalizeHabitOptions } from "@/helper/habitOptions";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import HabitBody from "./HabitBody";
import { useFocusEffect } from "expo-router";
import type { ListHabits, HabitDisplayProps, Habit, HabitData } from "@/types";
import UnexpectedError from "../UnexpectedError";
import { useCurrentDate } from "@/stores/currentDate";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useAnimatedRef } from "react-native-reanimated"
import Sortable from "react-native-sortables"

export default function HabitGallery(props: HabitDisplayProps) {
    const [habits, setHabits] = useState<ListHabits[]>([])
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null)
    const isFirstRender = useRef(true)
    const currentDate = useCurrentDate((state) => state.currentDate)
    const scrollRef = useAnimatedRef<Animated.ScrollView>()

    const getHabits = useCallback(async () => {
        const res = await listHabits()
        if (res.success) {
            setHabits(res.data)
        }
        else setSpawnExceptionMessage(res.error)
    }, [])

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
            habitOptions={normalizeHabitOptions(item.habitOptions)}
            createdAt={item.createdAt}
            habitHistory={item.habitHistory}
            needsLogging={item.needsLogging}
            requiredDays={item.requiredDays ?? undefined}
            updateUI={incrementRefreshKey}
        />
    )

    return (
        <>
            <GestureHandlerRootView style={{ flex: 1 }}>
                <Animated.ScrollView
                    ref={scrollRef}
                    contentContainerStyle={{ padding: 8, paddingTop: 12, paddingBottom: 160 }}
                >
                    <Sortable.Grid
                        columns={1}
                        rowGap={12}
                        data={habits}
                        keyExtractor={(habit) => String(habit.id)}
                        scrollableRef={scrollRef}
                        activeItemScale={1.01}
                        inactiveItemOpacity={1}
                        dragActivationDelay={250}
                        onDragEnd={({ data }) => setHabits(data)}
                        overDrag="none"
                        renderItem={renderHabit}
                    />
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
