import { SplashScreen, Stack } from "expo-router";
import { LogBox } from 'react-native';
import { Text, View } from "react-native"
import { useEffect } from "react"
import "../../global.css"
import Logo from "./components/Logo"
import FirstTimePopup from "./components/FirstTimePopup"
import UnexpectedError from "./components/UnexpectedError"

import * as SystemUI from 'expo-system-ui'
import useAppBootStrap from "../hooks/useAppBootstrap";
import { useFirstLaunch } from "@/hooks/useFirstLaunch";

export default function RootLayout() {
    const { ready, migrationError, rerollError, dismissRerollError } = useAppBootStrap()
    const { isFirstLaunch, markLaunched } = useFirstLaunch()

    LogBox.ignoreLogs(['InteractionManager has been deprecated']);
    LogBox.ignoreLogs(['[Reanimated]']);

    useEffect(() => {
        SystemUI.setBackgroundColorAsync('#000000').catch(() => {
            return;
        })
    }, [])

    useEffect(() => {
        if (ready) SplashScreen.hideAsync();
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
