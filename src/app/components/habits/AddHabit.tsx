import { Pressable, Text, View } from "react-native";
import type { AddHabitProps } from "@/types";

export default function AddHabit(props: AddHabitProps) {
    return (
        <>
            <Pressable
                onPress={() => props.toggleCreateHabit()}
                className="rounded-[4px] w-11 h-11 active:bg-[#202020] flex justify-center align-center"
            >
                <View pointerEvents="none">
                    <Text
                        pointerEvents="box-none"
                        className="text-4xl text-white text-center"
                    >
                        +
                    </Text>
                </View>
            </Pressable>
        </>
    );
}
