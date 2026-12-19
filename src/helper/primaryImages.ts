import { Image, type ImageRef } from "expo-image";

const primaryImageModules = {
    arrowDown: require("@/assets/webp/arrow-down.webp"),
    arrowUp: require("@/assets/webp/arrow-up.webp"),
    checkmark: require("@/assets/webp/checkmark.webp"),
    checkmarkBlack: require("@/assets/webp/checkmark-black.webp"),
    checkmarkGrayed: require("@/assets/webp/checkmark-grayed.webp"),
    dots: require("@/assets/webp/dots.webp"),
} as const;

export type PrimaryImageName = keyof typeof primaryImageModules;

const loadedPrimaryImages: Partial<Record<PrimaryImageName, ImageRef>> = {};

export const preloadPrimaryImages = async () => {
    const names = Object.keys(primaryImageModules) as PrimaryImageName[];
    const entries = await Promise.all(
        names.map(async (name) => {
            const image = await Image.loadAsync(primaryImageModules[name]);
            return [name, image] as const;
        })
    );
    for (const [name, image] of entries) {
        loadedPrimaryImages[name] = image;
    }
};

export const getPrimaryImage = (name: PrimaryImageName) =>
    loadedPrimaryImages[name] ?? primaryImageModules[name];
