import { SplashScreen, Stack } from "expo-router";
import { InteractionManager, LogBox } from 'react-native';
import { Text, View } from "react-native"
import { useEffect } from "react"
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

    useEffect(() => {
        if (ready) {
            SplashScreen.hideAsync();
            Asset.loadAsync(secondaryImages).catch(() => { });
        }
    }, [ready]);


    if (migrationError) {
        SplashScreen.hideAsync();
        return <View><Text>Error during useAppBootstrap: {migrationError}</Text></View>;
    }

    if (!ready) return null;

    return (
        <>
            <Logo />
            <Stack
                screenOptions={{
                    headerShown: false,
                    animation: 'none',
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
        </>
    );
}
