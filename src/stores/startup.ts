import { create } from "zustand";

type StartupStore = {
    contentMounted: boolean;
    markContentMounted: () => void;
};

export const useStartupStore = create<StartupStore>((set) => ({
    contentMounted: false,
    markContentMounted: () => set({ contentMounted: true }),
}));

export const selectStartupReady = (state: StartupStore) => state.contentMounted;
