import { Modal, Pressable, Text, View } from "react-native";
import type { UnexpectedErrorProps } from "@/types";

export default function UnexpectedError({ description, onClose }: UnexpectedErrorProps) {
    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <View className="bottom-20 flex-1 justify-end px-4">
                <View
                    pointerEvents="box-none"
                    accessibilityRole="alert"
                    className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-4"
                >
                    <View className="mb-2 flex-row items-start justify-between">
                        <Text className="text-xs text-white/90 font-bold uppercase">
                            Unexpected error
                        </Text>
                        <Pressable
                            onPress={onClose}
                            className="h-8 w-8 items-center justify-center rounded-[4px] active:bg-white/20"
                            accessibilityRole="button"
                            accessibilityLabel="Dismiss error"
                        >
                            <Text className="text-2xl font-bold text-white">✕</Text>
                        </Pressable>
                    </View>
                    <Text className="text-sm leading-5 text-slate-400">
                        {description || "There was an error while trying to perform your operation."}
                    </Text>
                </View>
            </View>
        </Modal>
    );
}
