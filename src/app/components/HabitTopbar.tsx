import { Pressable, Text, View } from "react-native";
import AddHabit from "./habits/AddHabit";
import SettingsButton from "./settings/SettingsButton";
type Topbar = {
    updateUI?: () => void
    toggleCreateHabit?: () => void
}
export default function HabitTopbar(prop: Topbar) {
    return (
        <View className="bg-black mt-11 h-[8vh] flex flex-row  border-white">
            <Text className="text-4xl text-white font-bold mt-auto p-4 w-[45%]">SelfCheck</Text>
            <View className=" border-white" style={{ width: "52%", gap: 8, marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "row", justifyContent: "flex-end" }}>
                {
                    prop.toggleCreateHabit && prop.updateUI && (
                        <AddHabit updateUI={prop.updateUI} toggleCreateHabit={prop.toggleCreateHabit} />
                    )
                }
                <SettingsButton />
            </View>
        </View>
    );
}
