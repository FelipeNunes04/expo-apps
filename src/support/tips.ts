/**
 * Voluntary support. Nothing is unlocked and nothing about supporters is stored.
 * - iOS: tips through Apple in-app purchase (App Store guideline 3.1.1), consumables bought any number of times.
 * - Android in Brazil: the Pix key, copied to the clipboard (same as the Peguei app).
 * - Android elsewhere: Pix only works in Brazil, so the option is hidden.
 */
import type { TipProduct, TipProducts, TipResult } from "../../modules/hydration-core";

/** Must match the consumables in App Store Connect and ios-tests/Tips.storekit. */
export const TIP_PRODUCT_IDS = ["apoio_gole", "apoio_copo", "apoio_garrafa"];
export const PIX_KEY = "felipennunes04@icloud.com";
export const SUPPORT_EMAIL = "felipennunes04@icloud.com";
export const REFUND_URL = "https://reportaproblem.apple.com";

export type SupportChannel = "in_app_purchase" | "pix_android";

export function supportChannel(os: string, region: string | null): SupportChannel | null {
  if (os === "ios") return "in_app_purchase";
  if (os === "android" && region === "BR") return "pix_android";
  return null;
}

export type TipState = {
  phase: "loading" | "ready" | "unavailable" | "error" | "blocked";
  products: TipProduct[];
  /** Product being bought; every button is disabled meanwhile so a double tap cannot buy twice. */
  buying: string | null;
  notice: "pending" | "error" | null;
  thanks: boolean;
};

export type TipAction =
  | { type: "load" }
  | { type: "blocked" }
  | { type: "loaded"; result: TipProducts }
  | { type: "buy"; id: string }
  | { type: "result"; result: TipResult }
  | { type: "completed" };

export const initialTipState: TipState = { phase: "loading", products: [], buying: null, notice: null, thanks: false };

export function tipReducer(state: TipState, action: TipAction): TipState {
  switch (action.type) {
    case "load":
      return { ...state, phase: "loading", notice: null };
    case "blocked":
      return { ...state, phase: "blocked" };
    case "loaded": {
      const { products, error } = action.result;
      if (products.length > 0) return { ...state, phase: "ready", products };
      // No products and no error: the IDs are not on sale (yet) in this storefront.
      return { ...state, phase: error ? "error" : "unavailable", products: [] };
    }
    case "buy":
      return state.buying ? state : { ...state, buying: action.id, notice: null };
    case "result":
      switch (action.result.status) {
        case "success":
          return { ...state, buying: null, notice: null, thanks: true };
        case "cancelled":
          return { ...state, buying: null };
        case "pending":
          return { ...state, buying: null, notice: "pending" };
        default:
          return { ...state, buying: null, notice: "error" };
      }
    case "completed":
      // A pending purchase approved later (Ask to Buy): the same thank-you as any other tip.
      return { ...state, buying: null, notice: null, thanks: true };
  }
}
