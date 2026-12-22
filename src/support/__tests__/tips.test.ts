import { initialTipState, supportChannel, tipReducer, type TipState } from "../tips";

const products = [
  { id: "apoio_gole", name: "Apoio Gole", price: "R$ 4,90" },
  { id: "apoio_copo", name: "Apoio Copo", price: "R$ 9,90" },
  { id: "apoio_garrafa", name: "Apoio Garrafa", price: "R$ 19,90" },
];
const ready: TipState = { ...initialTipState, phase: "ready", products };

describe("supportChannel", () => {
  it("uses in-app purchase on iOS everywhere", () => {
    expect(supportChannel("ios", "BR")).toBe("in_app_purchase");
    expect(supportChannel("ios", "US")).toBe("in_app_purchase");
  });
  it("offers Pix on Android only in Brazil", () => {
    expect(supportChannel("android", "BR")).toBe("pix_android");
    expect(supportChannel("android", "US")).toBeNull();
    expect(supportChannel("android", null)).toBeNull();
    expect(supportChannel("web", "BR")).toBeNull();
  });
});

describe("tipReducer", () => {
  it("shows the products the store returned", () => {
    expect(tipReducer(initialTipState, { type: "loaded", result: { products } })).toEqual(ready);
  });

  it("keeps the products that loaded when others are missing", () => {
    const s = tipReducer(initialTipState, { type: "loaded", result: { products: products.slice(0, 1) } });
    expect(s.phase).toBe("ready");
    expect(s.products.map((p) => p.id)).toEqual(["apoio_gole"]);
  });

  it("says unavailable when no product is on sale, and error on a network failure", () => {
    expect(tipReducer(initialTipState, { type: "loaded", result: { products: [] } }).phase).toBe("unavailable");
    expect(tipReducer(initialTipState, { type: "loaded", result: { products: [], error: "networkError" } }).phase).toBe("error");
  });

  it("retries from the error state", () => {
    const failed = tipReducer(initialTipState, { type: "loaded", result: { products: [], error: "networkError" } });
    expect(tipReducer(failed, { type: "load" }).phase).toBe("loading");
  });

  it("does not try to buy when the device cannot pay", () => {
    expect(tipReducer(initialTipState, { type: "blocked" }).phase).toBe("blocked");
  });

  it("ignores a second tap while a purchase is running", () => {
    const buying = tipReducer(ready, { type: "buy", id: "apoio_gole" });
    expect(tipReducer(buying, { type: "buy", id: "apoio_garrafa" }).buying).toBe("apoio_gole");
  });

  it("thanks the same way for any amount", () => {
    for (const p of products) {
      const s = tipReducer(tipReducer(ready, { type: "buy", id: p.id }), { type: "result", result: { status: "success" } });
      expect(s).toEqual({ ...ready, thanks: true });
    }
  });

  it("lets the same tip be bought again", () => {
    const thanked = tipReducer(tipReducer(ready, { type: "buy", id: "apoio_copo" }), { type: "result", result: { status: "success" } });
    expect(tipReducer({ ...thanked, thanks: false }, { type: "buy", id: "apoio_copo" }).buying).toBe("apoio_copo");
  });

  it("goes back quietly when the purchase is cancelled", () => {
    const s = tipReducer(tipReducer(ready, { type: "buy", id: "apoio_gole" }), { type: "result", result: { status: "cancelled" } });
    expect(s).toEqual(ready);
  });

  it("explains a pending purchase and thanks when it is approved later", () => {
    const pending = tipReducer(tipReducer(ready, { type: "buy", id: "apoio_gole" }), { type: "result", result: { status: "pending" } });
    expect(pending.notice).toBe("pending");
    expect(tipReducer(pending, { type: "completed" })).toEqual({ ...ready, thanks: true });
  });

  it("shows a short error and frees the buttons", () => {
    const s = tipReducer(tipReducer(ready, { type: "buy", id: "apoio_gole" }), { type: "result", result: { status: "error", code: "networkError" } });
    expect(s).toMatchObject({ buying: null, notice: "error", thanks: false });
  });
});
