import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type SettingsState = {
    theme: 'light' | 'dark' | 'system';
    defaultToNotCompleted: boolean;
    setTheme: (theme: SettingsState['theme']) => void;
    setDefaultToNotCompleted: (on: boolean) => void;
};

export const useSettings = create<SettingsState>()(
    persist(
        (set) => ({
            theme: 'system',
            defaultToNotCompleted: true,
            setTheme: (theme) => set({ theme }),
            setDefaultToNotCompleted: (defaultToNotCompleted) => set({ defaultToNotCompleted }),
        }),
        {
            name: 'settings',
            storage: createJSONStorage(() => AsyncStorage),
            version: 1,
        }
    )
);
