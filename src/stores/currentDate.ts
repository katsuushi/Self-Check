import { create } from "zustand"

type CurrentDateFlags = {
    currentDate: string;
    updateDate: (date:string) => void;
}

export const useCurrentDate = create<CurrentDateFlags>((set) => ({

    currentDate: "",
    updateDate: (date: string) => set(() => ({ currentDate: date }))

}))
