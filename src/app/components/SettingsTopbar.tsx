import { Pressable, Text, View } from "react-native";
import LeftArrow from "@/assets/svg/left-arrow.svg"
import { useRouter } from "expo-router";
export default function SettingsTopbar() {

    const router = useRouter();

    const onReturn = () => {
        console.log("ohhhhhhhh")
        router.canGoBack() ? router.back() : router.replace("/pages/habits")
    }

    return (
        <View className="bg-black mt-11 h-[8vh] flex flex-row align-center">
            <Pressable
                onClick={onReturn}
                className="ml-2 mt-auto mb-auto rounded-[4px] w-11 h-11 flex justify-center items-center active:bg-[#202020]"
            >
                <LeftArrow width={16} height={16} color="white" className="border border-white" />
            </Pressable>
            <Text className="text-4xl text-white font-bold mt-auto p-4 w-[45%]">Settings</Text>
        </View>
    );
}
