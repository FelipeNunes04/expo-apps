/**
 * Remote push via Firebase Cloud Messaging. Reuses the notification permission asked in the
 * reminder pre-prompt; never asks on its own.
 *
 * Topics: everyone with permission is in exactly one of lang_pt | lang_en | lang_es; only users
 * who turned on "Dicas e novidades" are in `marketing`.
 * Payload contract (data): `screen` = home | challenge | settings, `campaign` = free text.
 */
import { analytics } from "../analytics";
import { withFirebase } from "../firebase";
import type { Language } from "../i18n";
import { openRoute, parseRoute } from "../navigation/routes";

const LANG_TOPICS: Record<Language, string> = { pt: "lang_pt", en: "lang_en", es: "lang_es" };
export const MARKETING_TOPIC = "marketing";

let lastSync = "";

export async function syncPushTopics(opts: { language: Language; marketingOptIn: boolean; permissionGranted: boolean }) {
  const key = JSON.stringify(opts);
  if (key === lastSync || !opts.permissionGranted) return;
  await withFirebase(async ({ messaging: m }) => {
    const messaging = m.getMessaging();
    await m.getToken(messaging); // registers with APNs/FCM before topic calls
    for (const [lang, topic] of Object.entries(LANG_TOPICS)) {
      if (lang === opts.language) await m.subscribeToTopic(messaging, topic);
      else await m.unsubscribeFromTopic(messaging, topic);
    }
    if (opts.marketingOptIn) await m.subscribeToTopic(messaging, MARKETING_TOPIC);
    else await m.unsubscribeFromTopic(messaging, MARKETING_TOPIC);
    lastSync = key;
  });
}

function handleOpen(data: Record<string, unknown> | undefined) {
  const campaign = typeof data?.campaign === "string" ? data.campaign : "none";
  analytics.track("push_opened", { campaign });
  const route = parseRoute(typeof data?.screen === "string" ? data.screen : null);
  if (route) openRoute(route);
}

/** Handles pushes opened from background and from a cold start. Returns an unsubscribe fn. */
export function listenPushOpens(): () => void {
  let unsubscribe: (() => void) | undefined;
  withFirebase(async ({ messaging: m }) => {
    const messaging = m.getMessaging();
    unsubscribe = m.onNotificationOpenedApp(messaging, (msg) => handleOpen(msg.data));
    const initial = await m.getInitialNotification(messaging);
    if (initial) handleOpen(initial.data);
  });
  return () => unsubscribe?.();
}
