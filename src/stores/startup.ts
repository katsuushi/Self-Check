import { create } from "zustand";

type StartupStore = {
    contentMounted: boolean;
    pendingImages: number;
    markContentMounted: () => void;
    registerImage: () => void;
    settleImage: () => void;
};

export const useStartupStore = create<StartupStore>((set) => ({
    contentMounted: false,
    pendingImages: 0,
    markContentMounted: () => set({ contentMounted: true }),
    registerImage: () => set((state) => ({ pendingImages: state.pendingImages + 1 })),
    settleImage: () =>
        set((state) => ({ pendingImages: Math.max(0, state.pendingImages - 1) })),
}));

export const selectStartupReady = (state: StartupStore) =>
    state.contentMounted && state.pendingImages === 0;
