import { SplashScreen, Stack } from "expo-router";
import { InteractionManager, LogBox } from 'react-native';
import { Text, View } from "react-native"
import { useCallback, useEffect } from "react"
import "../../global.css"
import Logo from "./components/Logo"
import FirstTimePopup from "./components/FirstTimePopup"
import UnexpectedError from "./components/UnexpectedError"

import * as SystemUI from 'expo-system-ui'
import useAppBootStrap from "../hooks/useAppBootstrap";
import { useFirstLaunch } from "@/hooks/useFirstLaunch";
import { Asset } from "expo-asset";

SystemUI.setBackgroundColorAsync('#000000').catch(() => {
    return;
})
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const { ready, migrationError, rerollError, dismissRerollError } = useAppBootStrap()
    const { isFirstLaunch, markLaunched } = useFirstLaunch()

    const secondaryImages = [
        require("@/assets/images/clock.png"),
        require("@/assets/images/fire.png"),
        require("@/assets/images/medal.png"),
        require("@/assets/images/right-arrow.png"),
        require("@/assets/images/left-arrow.png"),
        require("@/assets/images/calendar.png"),
    ]

    LogBox.ignoreLogs(['InteractionManager has been deprecated']);
    LogBox.ignoreLogs(['[Reanimated]']);

    const onLayoutRootView = useCallback(() => {
        if (ready) {
            SplashScreen.hide();
            Asset.loadAsync(secondaryImages).catch(() => { });
        }
    }, [ready]);


    if (migrationError) {
        SplashScreen.hide();
        return <View><Text>Error during useAppBootstrap: {migrationError}</Text></View>;
    }

    if (!ready) return null;

    return (
        <View style={{ flex: 1, backgroundColor: "#000000", }} onLayout={onLayoutRootView}>
            <Logo />
            <Stack
                screenOptions={{
                    headerShown: false,
                    animation: 'none',
                    contentStyle: { backgroundColor: "#000000" }
                }}
            />
            {isFirstLaunch && !rerollError && (
                <FirstTimePopup onClose={markLaunched} />
            )}
            {rerollError && (
                <UnexpectedError
                    description={rerollError}
                    onClose={dismissRerollError}
                />
            )}
        </View>
    );
}
