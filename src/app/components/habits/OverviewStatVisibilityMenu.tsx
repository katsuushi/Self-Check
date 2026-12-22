import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import type {
    OverviewStatVisibility,
    OverviewStatVisibilityMenuProps,
    OverviewStatVisibilityTab,
    PrimaryStat,
} from "@/types";
import PrimaryImage from "../PrimaryImage";

const VISIBILITY_STAT_OPTIONS: { label: string; key: keyof OverviewStatVisibility }[] = [
    { label: "Streak", key: "streak" },
    { label: "Best Streak", key: "bestStreak" },
    { label: "Created At", key: "createdAt" },
    { label: "Total", key: "total" },
];

const PRIMARY_STAT_OPTIONS: { label: string; key: PrimaryStat }[] = [
    { label: "Streak", key: "streak" },
    { label: "Best Streak", key: "bestStreak" },
    { label: "Total", key: "total" },
];

const TABS: { label: string; key: OverviewStatVisibilityTab }[] = [
    { label: "Overview", key: "overview" },
    { label: "Primary", key: "primary" },
];

export default function OverviewStatVisibilityMenu({
    overviewStatVisibility,
    primaryStats,
    onClose,
    onSave,
}: OverviewStatVisibilityMenuProps) {
    const [activeTab, setActiveTab] = useState<OverviewStatVisibilityTab>("overview");
    const [selectedOverviewVisibility, setSelectedOverviewVisibility] = useState(overviewStatVisibility);
    const [selectedPrimaryStats, setSelectedPrimaryStats] = useState(primaryStats);

    const toggleVisibility = (key: keyof OverviewStatVisibility) => {
        setSelectedOverviewVisibility((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const togglePrimaryStat = (stat: PrimaryStat) => {
        setSelectedPrimaryStats([stat])
    };

    const renderOption = (label: string, isSelected: boolean, onPress: () => void) => (
        <Pressable
            key={label}
            onPress={onPress}
            className="flex-row bg-[#000] items-center gap-4 rounded-lg px-3 py-2 active:bg-white/10"
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={label}
        >
            <View
                className={`h-8 w-8 items-center justify-center rounded-md border-2 border-white ${isSelected ? "bg-white" : "bg-[#000]"}`}
            >
                <PrimaryImage
                    name={isSelected ? "checkmarkBlack" : "checkmark"}
                    priority="high"
                    transition={0}
                    cachePolicy="memory-disk"
                    style={{ width: 16, height: 16 }}
                />
            </View>
            <Text className="text-md text-white">
                {label}
            </Text>
        </Pressable>
    );

    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <View className="flex-1 items-center justify-center">
                <Pressable
                    className="absolute inset-0 bg-black/60"
                    onPress={onClose}
                />

                <View className="w-[66vw] max-w-md rounded-2xl border border-white/10 bg-[#0a0a0a] p-4">
                    <Text className="text-center text-lg font-bold text-white">
                        Visibility Options
                    </Text>

                    <View className="mt-4 flex-row gap-2">
                        {TABS.map((tab) => {
                            const isActive = activeTab === tab.key;

                            return (
                                <Pressable
                                    key={tab.key}
                                    onPress={() => setActiveTab(tab.key)}
                                    className={`flex-1 items-center rounded-lg px-3 py-2 active:bg-white/10 ${isActive ? "bg-white" : "bg-[#000]"}`}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: isActive }}
                                    accessibilityLabel={`${tab.label} tab`}
                                >
                                    <Text className={`font-bold ${isActive ? "text-black" : "text-white"}`}>
                                        {tab.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    <View
                        className="mt-4 gap-2"
                        style={{ display: activeTab === "overview" ? "flex" : "none" }}
                    >
                        {VISIBILITY_STAT_OPTIONS.map((option) =>
                            renderOption(
                                option.label,
                                selectedOverviewVisibility[option.key],
                                () => toggleVisibility(option.key)
                            )
                        )}
                    </View>

                    <View
                        className="mt-4 gap-2"
                        style={{ display: activeTab === "primary" ? "flex" : "none" }}
                    >
                        {PRIMARY_STAT_OPTIONS.map((option) =>
                            renderOption(
                                option.label,
                                selectedPrimaryStats.includes(option.key),
                                () => togglePrimaryStat(option.key)
                            )
                        )}
                    </View>

                    <View className="mt-4 flex-row justify-end">
                        <Pressable
                            onPress={() => onSave({
                                overviewStatVisibility: selectedOverviewVisibility,
                                primaryStats: selectedPrimaryStats,
                            })}
                            className="h-12 w-12 items-center justify-center rounded-xl bg-cyan-400 active:bg-cyan-500"
                            accessibilityRole="button"
                            accessibilityLabel="Save visibility options"
                        >
                            <PrimaryImage
                                name="checkmark"
                                priority="high"
                                transition={0}
                                cachePolicy="memory-disk"
                                style={{ width: 20, height: 20 }}
                            />
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
