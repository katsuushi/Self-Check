import { Pressable, Text, View } from "react-native";
import type { AddHabitProps } from "@/types";
import PlusIcon from "@/assets/svg/plus.svg"

export default function AddHabit(props: AddHabitProps) {
    return (
        <>
            <Pressable
                onPress={() => props.toggleCreateHabit()}
                className="rounded-[4px] w-11 h-11 active:bg-[#202020] flex justify-center align-center"
            >
                <View pointerEvents="none" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <PlusIcon width={20} height={20} color="white" />
                </View>
            </Pressable>
        </>
    );
}
