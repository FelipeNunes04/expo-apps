/** In-app destinations reachable from deep links, the widget and push payloads (`data.screen`). */
export type Route = "home" | "challenge" | "settings" | "support";

type Listener = (route: Route) => void;
const listeners = new Set<Listener>();
let pending: Route | null = null;

export function parseRoute(value: string | null | undefined): Route | null {
  if (!value) return null;
  const path = value.replace(/^watertracker:\/\//, "").split(/[?#]/)[0].replace(/^\/|\/$/g, "");
  if (path === "challenge" || path === "settings" || path === "home" || path === "support") return path;
  if (path === "") return "home";
  return null;
}

/** Delivered to the current listener, or kept until the UI subscribes (cold start). */
export function openRoute(route: Route) {
  if (listeners.size === 0) pending = route;
  listeners.forEach((l) => l(route));
}

export function subscribeRoutes(listener: Listener): () => void {
  listeners.add(listener);
  if (pending) {
    const r = pending;
    pending = null;
    listener(r);
  }
  return () => listeners.delete(listener);
}
