import { Image, type ImageProps } from "expo-image";
import { useCallback, useEffect, useRef } from "react";
import { getPrimaryImage, type PrimaryImageName } from "@/helper/primaryImages";
import { useStartupStore } from "@/stores/startup";

type PrimaryImageProps = Omit<ImageProps, "source"> & {
    name: PrimaryImageName;
};

export default function PrimaryImage({
    name,
    onDisplay,
    onError,
    ...props
}: PrimaryImageProps) {
    const registered = useRef(false);
    const displayed = useRef(false);
    const settled = useRef(false);

    const settle = useCallback(() => {
        if (settled.current || !registered.current) return;
        settled.current = true;
        useStartupStore.getState().settleImage();
    }, []);

    useEffect(() => {
        registered.current = true;
        useStartupStore.getState().registerImage();
        if (displayed.current) settle();

        return () => {
            if (!settled.current) {
                settled.current = true;
                useStartupStore.getState().settleImage();
            }
        };
    }, [settle]);

    const handleDisplay = () => {
        displayed.current = true;
        settle();
        onDisplay?.();
    };

    const handleError: NonNullable<ImageProps["onError"]> = (event) => {
        displayed.current = true;
        settle();
        onError?.(event);
    };

    return (
        <Image
            {...props}
            source={getPrimaryImage(name)}
            onDisplay={handleDisplay}
            onError={handleError}
        />
    );
}
