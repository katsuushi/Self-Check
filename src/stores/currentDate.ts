import { create } from "zustand"

const useCurrentDate = create((set) => ({

    currentDate: "",
    updateDate: (date: string) => set(() => ({ currentDate: date }))

}))
