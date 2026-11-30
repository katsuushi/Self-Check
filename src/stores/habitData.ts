import type { HabitHistory, HabitOptions } from "@/types";
import { create } from "zustand";

type HabitDataStore = {
    history: HabitHistory,
    options: HabitOptions,
    setHistory: (history: HabitHistory) => void;
    setOptions: (options: HabitOptions) => void;

};

export const useHabitDataStore = create<HabitDataStore>((set) => ({
    history: {},
    options: { type: "yesNo", targetGoal: 0, frequencyType: "everyday", frequencyAmount: 0, logDays: [] },
    setHistory: (history) => set({ history }),
    setOptions: (options) => set({ options }),
}));
