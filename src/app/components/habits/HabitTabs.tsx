import { Pressable, Text, View } from "react-native";

export type ActiveTab = "All" | "Completed" | "Not Completed"
type HabitTabs = {
    activeTab: string
    onSwitch: (tab: string) => void
}
export const TABS = ["All", "Completed", "Not completed"]


export default function HabitTabs(prop: HabitTabs) {

    const onSwitchTab = (tab: string) => {
        prop.onSwitch(tab)
    }

    return (
        <View className="h-10 flex-row justify-evenly gap-2 px-2 mb-2">

            {
                TABS.map((value) => (
                    <Pressable
                        onPress={() => onSwitchTab(value)}
                        key={value}
                        className={`w-[30%] flex items-center justify-center rounded-[4px] ${prop.activeTab === value ? "bg-white" : "bg-[#000]"}`}
                        accessibilityRole="button"
                    >
                        <Text className={`text-center text-xs font-bold ${prop.activeTab === value ? "text-black" : "text-white"}`}>
                            {value}
                        </Text>
                    </Pressable>
                )
                )
            }

        </View>

    )

}
