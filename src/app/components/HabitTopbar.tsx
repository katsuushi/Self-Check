import { Pressable, Text, View } from "react-native";
import AddHabit from "./habits/AddHabit";
type Topbar = {
    updateUI: () => void
    toggleCreateHabit: () => void
}
export default function HabitTopbar(prop: Topbar) {
    return (
        <View className="bg-black mt-12 h-[8vh] flex flex-row  border-white">
            <Text className="text-4xl text-white font-bold mt-auto p-4 w-[45%]">SelfCheck</Text>
            <View className=" border-white" style={{ width: "48%", gap: 8, marginTop: "auto", marginBottom: "auto", display: "flex", flexDirection: "row", justifyContent: "flex-end" }}>
                <AddHabit updateUI={prop.updateUI} toggleCreateHabit={prop.toggleCreateHabit} />
                <Pressable className="rounded-[4px] w-11 h-11 active:bg-[#202020] flex justify-center align-center">
                    <Text className="text-white text-center text-2xl">
                        C
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}
