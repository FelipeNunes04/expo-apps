import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Modal, Platform, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { HydrationProvider, useHydration } from "./src/state/HydrationProvider";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { ChallengeScreen } from "./src/screens/ChallengeScreen";
import { NotificationPromptScreen } from "./src/screens/NotificationPromptScreen";
import { CelebrationOverlay } from "./src/screens/CelebrationOverlay";
import { SupportScreen } from "./src/screens/SupportScreen";
import { theme } from "./src/ui";
import { useScreenView } from "./src/analytics/useScreenView";
import { openRoute, parseRoute, subscribeRoutes } from "./src/navigation/routes";
import { region, t } from "./src/i18n";
import { supportChannel } from "./src/support/tips";

type Sheet = "settings" | "challenge" | "support" | null;

function Root() {
  const { snapshot, supported, celebration, dismissCelebration, showNotificationPrompt } = useHydration();
  const [sheet, setSheet] = useState<Sheet>(null);
  // Support opened from Settings returns there; opened from a deep link it just closes.
  const [supportFromSettings, setSupportFromSettings] = useState(false);

  // Deep links (watertracker://home|challenge|settings from widget, In-App Event) and push
  // payloads (data.screen) both go through the route bus.
  useEffect(() => {
    const unsubscribe = subscribeRoutes((route) => {
      // Support has no screen where neither channel exists (Android outside Brazil).
      if (route === "support" && !supportChannel(Platform.OS, region)) return;
      setSupportFromSettings(false);
      setSheet(route === "home" ? null : route);
    });
    const fromUrl = (url: string | null | undefined) => {
      const route = parseRoute(url);
      if (route) openRoute(route);
    };
    Linking.getInitialURL().then(fromUrl);
    const sub = Linking.addEventListener("url", (e) => fromUrl(e.url));
    return () => {
      unsubscribe();
      sub.remove();
    };
  }, []);

  const notificationPromptVisible = showNotificationPrompt && !celebration && sheet === null;

  // Onboarding reports its own steps.
  const ready = supported && snapshot?.onboarding.completed;
  useScreenView(
    !ready ? null : celebration ? "goal_celebration" : (sheet ?? (notificationPromptVisible ? "notification_prompt" : "home")),
  );

  // Android back from Support returns to Settings, like its Close button. On iOS this also fires
  // after the swipe-down dismissal, which must close the sheet.
  const closeSheet = () => setSheet(Platform.OS === "android" && sheet === "support" && supportFromSettings ? "settings" : null);

  if (!supported) {
    return (
      <View style={styles.center}>
        <Text>{t("common.unsupportedPlatform")}</Text>
      </View>
    );
  }
  if (!snapshot) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }
  if (!snapshot.onboarding.completed) return <OnboardingScreen />;

  return (
    <>
      <HomeScreen onOpenSettings={() => setSheet("settings")} onOpenChallenge={() => setSheet("challenge")} />
      <Modal visible={sheet !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeSheet}>
        {sheet === "settings" && <SettingsScreen onClose={() => setSheet(null)} onOpenSupport={() => {
              setSupportFromSettings(true);
              setSheet("support");
            }} />}
        {sheet === "support" && <SupportScreen onClose={() => setSheet(supportFromSettings ? "settings" : null)} />}
        {sheet === "challenge" && <ChallengeScreen onClose={() => setSheet(null)} />}
      </Modal>
      <CelebrationOverlay result={celebration} onClose={dismissCelebration} />
      <NotificationPromptScreen visible={notificationPromptVisible} />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <HydrationProvider>
        <Root />
      </HydrationProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.background },
});
