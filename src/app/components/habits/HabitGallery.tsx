import { listHabits } from "@/services/listHabits";
import { normalizeHabitOptions } from "@/helper/habitOptions";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import HabitBody from "./HabitBody";
import { useFocusEffect } from "expo-router";
import type { ListHabits, HabitDisplayProps } from "@/types";
import UnexpectedError from "../UnexpectedError";
import { useCurrentDate } from "@/stores/currentDate";

export default function HabitGallery(props: HabitDisplayProps) {
    const [habits, setHabits] = useState<ListHabits[]>([])
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null)
    const isFirstRender = useRef(true)
    const currentDate = useCurrentDate((state) => state.currentDate)

    const getHabits = useCallback(async () => {
        const res = await listHabits()
        if (res.success) {
            setHabits(res.data)
            console.log(res.data.at(-2))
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

    return (
        <>
            <ScrollView className="p-4" contentContainerStyle={{ gap: 12 }}>
                {habits.map(habit => (
                    <View key={habit.id}>
                        <HabitBody
                            key={habit.id}
                            id={habit.id}
                            title={habit.title}
                            description={habit.description ?? undefined}
                            color={habit.color}
                            completed={habit.completed}
                            streak={habit.streak}
                            bestStreak={habit.bestStreak}
                            habitOptions={normalizeHabitOptions(habit.habitOptions)}
                            createdAt={habit.createdAt}
                            habitHistory={habit.habitHistory}
                            needsLogging={habit.needsLogging}
                            requiredDays={habit.requiredDays ?? undefined}
                            updateUI={incrementRefreshKey}
                        />
                    </View>
                ))}
                <View className="h-48"></View>
            </ScrollView>
            {SpawnExceptionMessage !== null && (
                <UnexpectedError
                    description={SpawnExceptionMessage}
                    onClose={() => setSpawnExceptionMessage(null)}
                />
            )}
        </>
    )
}
