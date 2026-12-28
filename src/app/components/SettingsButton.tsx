import { Pressable, Text, View } from "react-native";
import GearIcon from "@/assets/svg/gear.svg"
import { useRouter } from "expo-router";

export default function SettingsButton() {

    const router = useRouter()

    const onRedirect = () => {
        console.log("REDIRECT!!!!!!!!!!")
        router.push({
            pathname: "/pages/settings"
        })
    }

    return (
        <>
            <Pressable
                onPress={onRedirect}
                className="rounded-[4px] w-11 h-11 active:bg-[#202020] flex justify-center align-center"
            >
                <View pointerEvents="none" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <GearIcon width={20} height={20} color="white" />
                </View>
            </Pressable>
        </>
    );
}
