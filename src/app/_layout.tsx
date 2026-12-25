import { SplashScreen, Stack } from "expo-router";
import { LogBox } from 'react-native';
import { Text, View } from "react-native"
import { useCallback, useEffect, useRef } from "react"
import "../../global.css"
import Logo from "./components/Logo"
import FirstTimePopup from "./components/FirstTimePopup"
import UnexpectedError from "./components/UnexpectedError"

import * as SystemUI from 'expo-system-ui'
import useAppBootStrap from "../hooks/useAppBootstrap";
import { useFirstLaunch } from "@/hooks/useFirstLaunch";
import { selectStartupReady, useStartupStore } from "@/stores/startup";

const SPLASH_FALLBACK_TIMEOUT_MS = 3000;

SystemUI.setBackgroundColorAsync('#000000').catch(() => {
    return;
})
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const { ready, migrationError, rerollError, dismissRerollError } = useAppBootStrap()
    const { isFirstLaunch, markLaunched } = useFirstLaunch()
    const startupReady = useStartupStore(selectStartupReady)
    const splashHidden = useRef(false)

    LogBox.ignoreLogs(['InteractionManager has been deprecated']);
    LogBox.ignoreLogs(['[Reanimated]']);

    const hideSplash = useCallback(() => {
        if (splashHidden.current) return;
        splashHidden.current = true;
        SplashScreen.hide();
    }, []);

    useEffect(() => {
        if (!ready) return;

        if (startupReady) {
            hideSplash();
            return;
        }

        const timeout = setTimeout(hideSplash, SPLASH_FALLBACK_TIMEOUT_MS);
        return () => clearTimeout(timeout);
    }, [ready, startupReady, hideSplash]);


    if (migrationError) {
        SplashScreen.hide();
        return <View><Text>Error during useAppBootstrap: {migrationError}</Text></View>;
    }

    if (!ready) return null;

    return (
        <View style={{ flex: 1, backgroundColor: "#000000", }}>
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
