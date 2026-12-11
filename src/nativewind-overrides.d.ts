import "react-native";

declare module "react-native" {
    interface ViewProps {
        cssInterop?: boolean;
    }

    interface TextProps {
        cssInterop?: boolean;
    }

    interface PressableProps {
        cssInterop?: boolean;
    }
}
