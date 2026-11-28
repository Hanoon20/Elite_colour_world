import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useCatalog } from '../data/catalog.tsx';
import { clampQty } from '../lib/whatsapp.ts';
import type { Product } from '../types.ts';

type Line = { id: string; qty: number };
type Panel = 'search' | 'list' | 'menu' | null;
interface Store {
  items: { product: Product; qty: number }[]; count: number;
  add(p: Product, qty?: number): void; setQty(id: string, qty: number): void; remove(id: string): void; clear(): void;
  panel: Panel; open(p: Panel): void; toast: string;
}
const KEY = 'ecw-inquiry-v1';
const Ctx = createContext<Store | null>(null);

const read = (): Line[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((l) => typeof l?.id === 'string') : []; }
  catch { return []; }
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog();
  const [lines, setLines] = useState<Line[]>(read);
  const [panel, open] = useState<Panel>(null);
  const [toast, setToast] = useState('');
  const timer = useRef(0);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* private mode */ } }, [lines]);

  const add = useCallback((p: Product, qty = 1) => {
    setLines((l) => (l.some((x) => x.id === p.id)
      ? l.map((x) => (x.id === p.id ? { ...x, qty: clampQty(x.qty + qty) } : x))
      : [...l, { id: p.id, qty: clampQty(qty) }]));
    setToast(`${p.name} added to your inquiry list`);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  const value = useMemo<Store>(() => {
    const items = lines.flatMap((l) => { const product = products.find((p) => p.id === l.id); return product ? [{ product, qty: clampQty(l.qty) }] : []; });
    return {
      items, count: items.reduce((n, i) => n + i.qty, 0), add, panel, open, toast,
      setQty: (id, qty) => setLines((l) => l.map((x) => (x.id === id ? { ...x, qty: clampQty(qty) } : x))),
      remove: (id) => setLines((l) => l.filter((x) => x.id !== id)),
      clear: () => setLines([]),
    };
  }, [lines, products, add, panel, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx)!;
