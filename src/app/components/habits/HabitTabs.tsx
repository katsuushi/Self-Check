import { useState } from "react";
import { Pressable, Text, View } from "react-native";

type ActiveTab = "all" | "completed" | "not-completed"
const TABS = ["All", "Completed", "Not completed"]


export default function HabitTabs() {
    const [active, setActive] = useState("all")

    return (
        <View className="h-10 flex-row justify-evenly gap-2">

            {
                TABS.map((value) => (
                    <Pressable
                        onPress={() => setActive(value)}
                        key={value}
                        className={`w-[30%] flex items-center justify-center rounded-lg ${active === value ? "bg-white" : "bg-[#000]"}`}
                        accessibilityRole="button"
                    >
                        <Text className={`text-center text-xs font-bold ${active === value ? "text-black" : "text-white"}`}>
                            {value}
                        </Text>
                    </Pressable>
                )
                )
            }

        </View>

    )

}
