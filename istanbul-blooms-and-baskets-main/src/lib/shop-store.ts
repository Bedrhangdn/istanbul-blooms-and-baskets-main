import { useSyncExternalStore } from "react";

export interface CartItem {
  productId: string;
  quantity: number;
}

interface ShopState {
  cart: CartItem[];
  favorites: string[];
  coupon: string;
}

const STORAGE_KEY = "shop-state-v1";
const EMPTY: ShopState = { cart: [], favorites: [], coupon: "" };
export const MAX_QUANTITY = 50;

let state: ShopState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<ShopState>;
    state = {
      cart: Array.isArray(parsed.cart)
        ? parsed.cart.filter((i) => typeof i?.productId === "string" && Number.isInteger(i?.quantity) && i.quantity > 0)
        : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter((f) => typeof f === "string") : [],
      coupon: typeof parsed.coupon === "string" ? parsed.coupon : "",
    };
  } catch {
    state = EMPTY;
  }
}

function commit(next: ShopState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable: keep in-memory state
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    loaded = false;
    load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  // first subscriber after hydration picks up the stored state
  queueMicrotask(listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useShopState(): ShopState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
}

const clamp = (q: number) => Math.max(1, Math.min(MAX_QUANTITY, Math.floor(q)));

export const shopActions = {
  addToCart(productId: string, quantity = 1) {
    load();
    const existing = state.cart.find((i) => i.productId === productId);
    const cart = existing
      ? state.cart.map((i) => (i.productId === productId ? { ...i, quantity: clamp(i.quantity + quantity) } : i))
      : [...state.cart, { productId, quantity: clamp(quantity) }];
    commit({ ...state, cart });
  },
  setQuantity(productId: string, quantity: number) {
    load();
    commit({ ...state, cart: state.cart.map((i) => (i.productId === productId ? { ...i, quantity: clamp(quantity) } : i)) });
  },
  removeFromCart(productId: string) {
    load();
    commit({ ...state, cart: state.cart.filter((i) => i.productId !== productId) });
  },
  clearCart() {
    load();
    commit({ ...state, cart: [], coupon: "" });
  },
  toggleFavorite(productId: string): boolean {
    load();
    const has = state.favorites.includes(productId);
    commit({ ...state, favorites: has ? state.favorites.filter((f) => f !== productId) : [...state.favorites, productId] });
    return !has;
  },
  setCoupon(code: string) {
    load();
    commit({ ...state, coupon: code.trim().toUpperCase() });
  },
};
