'use client';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/** Chosen options, e.g. { Color: 'Black', 'Applicable model': 'iPhone 15' } */
export type Picks = Record<string, string>;
export type CartItem = {
  id: number; slug: string; name: string; price: number; qty: number; stock: number;
  picks?: Picks; preorder?: boolean; image?: string | null; icon?: string | null;
};
type Toast = { id: number; text: string; tone?: 'ok' | 'err' };

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  /** Is the visitor logged in? The cart and compare buttons are for members only. */
  member: boolean;
  /** `buying`: going straight to checkout, which asks a guest to log in and then brings them back. */
  add: (item: Omit<CartItem, 'qty'>, qty?: number, buying?: boolean) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  toast: (text: string, tone?: 'ok' | 'err') => void;
  toasts: Toast[];
  compare: number[];
  toggleCompare: (id: number, name?: string) => void;
  clearCompare: () => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = 'tf_cart_v3';
const CMP = 'tf_compare';
export const MAX_COMPARE = 4;
export const lineKey = (i: { id: number; picks?: Picks }) =>
  `${i.id}|${Object.entries(i.picks ?? {}).sort().map(([k, v]) => `${k}=${v}`).join(';')}`;
export const picksLabel = (p?: Picks) => Object.values(p ?? {}).join(' / ');
const maxFor = (i: { stock: number; preorder?: boolean }) => (i.preorder ? 10 : Math.min(20, i.stock));

export function CartProvider({ member, children }: { member: boolean; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const [compare, setCompare] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    // cart and compare list live in localStorage, which only exists after hydration
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(JSON.parse(localStorage.getItem(KEY) || '[]'));
      setCompare(JSON.parse(localStorage.getItem(CMP) || '[]'));
    } catch { /* ignore */ }
  }, []);
  const persist = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

  const toast = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  /** What a guest picked is kept, then they log in to see it. */
  const askLogin = useCallback((text: string) => {
    toast(text);
    router.push(`/account/login?next=${encodeURIComponent(pathname + location.search)}`);
  }, [toast, router, pathname]);

  const add = useCallback((item: Omit<CartItem, 'qty'>, qty = 1, buying = false) => {
    setItems((cur) => {
      const k = lineKey(item);
      const ex = cur.find((x) => lineKey(x) === k);
      const max = maxFor(item);
      const next = ex
        ? cur.map((x) => (x === ex ? { ...x, ...item, qty: Math.min(max, x.qty + qty) } : x))
        : [...cur, { ...item, qty: Math.min(max, qty) }];
      persist(KEY, next);
      return next;
    });
    if (member || buying) toast(`${item.name} added to cart`);
    else askLogin('Saved. Log in to see your cart');
  }, [toast, member, askLogin]);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((cur) => {
      const next = qty <= 0 ? cur.filter((x) => lineKey(x) !== key) : cur.map((x) => (lineKey(x) === key ? { ...x, qty: Math.min(qty, maxFor(x)) } : x));
      persist(KEY, next);
      return next;
    });
  }, []);

  const toggleCompare = useCallback((id: number, name?: string) => {
    setCompare((cur) => {
      const n = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id].slice(-MAX_COMPARE);
      persist(CMP, n);
      return n;
    });
    if (member) toast(name ? `${name} — compare list updated` : 'Compare list updated');
    else askLogin('Saved. Log in to compare products');
  }, [toast, member, askLogin]);

  const value = useMemo<Ctx>(() => ({
    member, items, open, setOpen, add, setQty, toast, toasts, compare, toggleCompare,
    clear: () => { setItems([]); persist(KEY, []); },
    clearCompare: () => { setCompare([]); persist(CMP, []); },
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.qty * i.price, 0),
  }), [member, items, open, add, setQty, toast, toasts, compare, toggleCompare]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
}

/* recently viewed products (for "Recently viewed" + "For you") */
const RV = 'tf_recent';
export function rememberView(id: number) {
  try {
    const cur: number[] = JSON.parse(localStorage.getItem(RV) || '[]');
    localStorage.setItem(RV, JSON.stringify([id, ...cur.filter((x) => x !== id)].slice(0, 20)));
  } catch { /* ignore */ }
}
export function recentViews(): number[] {
  try { return JSON.parse(localStorage.getItem(RV) || '[]'); } catch { return []; }
}
