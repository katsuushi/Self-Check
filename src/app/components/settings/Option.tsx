import { Pressable, View, Text } from "react-native"
import CheckmarkIcon from "@/assets/svg/checkmark.svg";

type SettingsOption = {
    title: string
    description: string
    value: boolean
    onTick: () => void
}

export default function Option(prop: SettingsOption) {

    return (
        <Pressable
            onPress={prop.onTick}
            className="flex-row items-center justify-between gap-4 rounded-[4px] p-3 active:bg-white/10"
            accessibilityRole="checkbox"
            accessibilityState={{ checked: prop.value }}
            accessibilityLabel="Default to Not completed tab"
        >
            <View className="flex-1">
                <Text className="text-lg font-semibold text-white">
                    {prop.title}
                </Text>
                <Text className="text-sm text-[#8A8A8A]">
                    {prop.description}
                </Text>
            </View>
            <View className="h-8 w-8 mr-6 items-center justify-center rounded-md border-2 border-white">
                {prop.value && (
                    <CheckmarkIcon width={18} height={18} color="#FFFFFF" />
                )}
            </View>
        </Pressable>

    )

}
