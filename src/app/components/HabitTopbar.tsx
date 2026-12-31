import { Text, View } from "react-native";
import AddHabit from "./habits/AddHabit";
import SettingsButton from "./settings/SettingsButton";
type Topbar = {
    updateUI?: () => void
    toggleCreateHabit?: () => void
}
export default function HabitTopbar(prop: Topbar) {
    return (
        <View className="bg-black mt-11 h-[8vh] min-h-14 flex-row items-center">
            <Text
                className="flex-1 min-w-0 px-4 text-4xl text-white font-bold"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.5}
            >SelfCheck</Text>
            <View
                className="shrink-0 flex-row items-center gap-2 pr-3.5"
            >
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
