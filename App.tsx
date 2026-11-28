import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Modal, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { HydrationProvider, useHydration } from "./src/state/HydrationProvider";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { ChallengeScreen } from "./src/screens/ChallengeScreen";
import { NotificationPromptScreen } from "./src/screens/NotificationPromptScreen";
import { CelebrationOverlay } from "./src/screens/CelebrationOverlay";
import { theme } from "./src/ui";

type Sheet = "settings" | "challenge" | null;

/** watertracker://challenge, watertracker://home (widget, push, In-App Event). */
function routeFromUrl(url: string | null | undefined): Sheet | "home" | null {
  if (!url) return null;
  const path = url.replace(/^watertracker:\/\//, "").split(/[?#]/)[0].replace(/\/$/, "");
  if (path === "challenge") return "challenge";
  if (path === "settings") return "settings";
  if (path === "home" || path === "") return "home";
  return null;
}

function Root() {
  const { snapshot, supported, celebration, dismissCelebration, showNotificationPrompt } = useHydration();
  const [sheet, setSheet] = useState<Sheet>(null);

  useEffect(() => {
    const apply = (url: string | null | undefined) => {
      const route = routeFromUrl(url);
      if (route) setSheet(route === "home" ? null : route);
    };
    Linking.getInitialURL().then(apply);
    const sub = Linking.addEventListener("url", (e) => apply(e.url));
    return () => sub.remove();
  }, []);

  if (!supported) {
    return (
      <View style={styles.center}>
        <Text>This platform is not supported yet.</Text>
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
      <Modal visible={sheet !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSheet(null)}>
        {sheet === "settings" && <SettingsScreen onClose={() => setSheet(null)} />}
        {sheet === "challenge" && <ChallengeScreen onClose={() => setSheet(null)} />}
      </Modal>
      <CelebrationOverlay result={celebration} onClose={dismissCelebration} />
      <NotificationPromptScreen visible={showNotificationPrompt && !celebration && sheet === null} />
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
