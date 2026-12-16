import type { HabitHistory, HabitOptions } from "@/types";
import { create } from "zustand";

export type HabitDataCache = {
    history: HabitHistory;
    options: HabitOptions;
    requiredDays: Array<string> | undefined;
};

type HabitDataStore = {
    byId: Record<number, HabitDataCache>;
    setHabit: (id: number, data: HabitDataCache) => void;
    clearHabit: (id: number) => void;
};

export const useHabitDataStore = create<HabitDataStore>((set) => ({
    byId: {},
    setHabit: (id, data) =>
        set((state) => ({
            byId: {
                ...state.byId,
                [id]: data,
            },
        })),
    clearHabit: (id) =>
        set((state) => {
            const next = { ...state.byId };
            delete next[id];
            return { byId: next };
        }),
}));
