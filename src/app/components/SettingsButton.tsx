import { Pressable, Text, View } from "react-native";
import GearIcon from "@/assets/svg/gear.svg"

export default function SettingsButton() {

    const redirect = () => {

    }

    return (
        <>
            <Pressable
                onPress={redirect}
                className="rounded-[4px] w-11 h-11 active:bg-[#202020] flex justify-center align-center"
            >
                <View pointerEvents="none" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <GearIcon width={20} height={20} color="white" />
                </View>
            </Pressable>
        </>
    );
}
