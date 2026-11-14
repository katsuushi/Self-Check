import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { createHabit } from "../../services/createHabit";
import CreateHabit from "./CreateHabit";
import UnexpectedError from "./UnexpectedError";
import type { AddHabitProps } from "@/types";

export default function AddHabit(props: AddHabitProps) {
    const [visible, setVisible] = useState(false);
    const [SpawnExceptionMessage, setSpawnExceptionMessage] = useState<string | null>(null);

    return (
        <>
            {!visible ? (
                <Pressable
                    onPress={() => setVisible(true)}
                    className="absolute bottom-20 right-12 w-16 h-16 rounded-md bg-cyan-400 active:bg-cyan-500 flex justify-center align-center"
                >
                    <View pointerEvents="none">
                        <Text
                            pointerEvents="box-none"
                            className="text-5xl text-white font-bold text-center"
                        >
                            +
                        </Text>
                    </View>
                </Pressable>
            ) : (
                <CreateHabit
                    onClose={() => setVisible(false)}
                    onSave={async ({ title, description, color, habitType, targetGoal }) => {
                        const res = await createHabit(
                            title,
                            description,
                            color,
                            habitType,
                            targetGoal
                        );
                        if (res.success) {
                            props.updateUI();
                            return true;
                        }
                        setSpawnExceptionMessage(res.error);
                        return false;
                    }}
                />
            )}
            {SpawnExceptionMessage !== null && (
                <UnexpectedError
                    description={SpawnExceptionMessage}
                    onClose={() => setSpawnExceptionMessage(null)}
                />
            )}
        </>
    );
}
