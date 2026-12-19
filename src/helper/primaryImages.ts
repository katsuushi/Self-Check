import { Image, type ImageRef } from "expo-image";

const primaryImageModules = {
    arrowDown: require("@/assets/images/arrow-down.png"),
    arrowUp: require("@/assets/images/arrow-up.png"),
    checkmark: require("@/assets/images/checkmark.png"),
    checkmarkBlack: require("@/assets/images/checkmark-black.png"),
    checkmarkGrayed: require("@/assets/images/checkmark-grayed.png"),
    dots: require("@/assets/images/dots.png"),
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
