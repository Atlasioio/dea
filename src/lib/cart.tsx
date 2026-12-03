"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import type { FormKey, MetalKey } from "./catalog";

export type RingItem = {
  id: string;
  kind?: "ring";
  emblem: string;
  form: FormKey;
  metal: MetalKey;
  size: string;
  engraving: string;
  priceSek: number;
};

// A signed fine-art print of the painting for an emblem's place.
export type PrintItem = {
  id: string;
  kind: "print";
  emblem: string;
  priceSek: number;
};

export type CartItem = RingItem | PrintItem;
export type NewCartItem = Omit<RingItem, "id"> | Omit<PrintItem, "id">;

export type GiftOptions = {
  isGift: boolean;
  cardLanguage: string;
  message: string;
};

type CartState = { items: CartItem[]; gift: GiftOptions; ready: boolean };

const STORAGE_KEY = "dea-bag-v2";
const DEFAULT_GIFT: GiftOptions = { isGift: false, cardLanguage: "English", message: "" };
const SERVER_STATE: CartState = { items: [], gift: DEFAULT_GIFT, ready: false };

// A tiny external store backed by localStorage, so the bag survives reloads
// and stays in sync across tabs.
let state: CartState = SERVER_STATE;
const listeners = new Set<() => void>();

function load(): CartState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      gift: { ...DEFAULT_GIFT, ...parsed.gift },
      ready: true,
    };
  } catch {
    return { items: [], gift: DEFAULT_GIFT, ready: true };
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function update(next: Partial<CartState>) {
  state = { ...state, ...next };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items, gift: state.gift }));
  } catch {
    // Storage can be unavailable (private mode); the bag still works for this visit.
  }
  emit();
}

function subscribe(listener: () => void) {
  if (!state.ready) state = load();
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  if (!state.ready && typeof window !== "undefined") state = load();
  return state;
}

function getServerSnapshot() {
  return SERVER_STATE;
}

type CartContextValue = CartState & {
  add: (item: NewCartItem) => void;
  remove: (id: string) => void;
  setGift: (gift: GiftOptions) => void;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const actions = {
  add(item: NewCartItem) {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    update({ items: [...state.items, { ...item, id } as CartItem] });
  },
  remove(id: string) {
    update({ items: state.items.filter((i) => i.id !== id) });
  },
  setGift(gift: GiftOptions) {
    update({ gift });
  },
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const value = useMemo<CartContextValue>(
    () => ({ ...snapshot, ...actions, subtotal: snapshot.items.reduce((sum, i) => sum + i.priceSek, 0) }),
    [snapshot],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
