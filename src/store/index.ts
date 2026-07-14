import { create } from 'zustand';
import { CartItem, Product, User, FilterState } from '../types';
import { cartService, userService } from '../services/storage';

// ─── Cart Store ───────────────────────────────────────────────────────────────
interface CartStore {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  total: () => number;
  count: () => number;
}
export const useCartStore = create<CartStore>((set, get) => ({
  items: cartService.get(),
  addItem: (product) => {
    const items = get().items;
    const existing = items.find(i => i.product.id === product.id);
    const updated = existing
      ? items.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
      : [...items, { product, quantity: 1 }];
    cartService.set(updated); set({ items: updated });
  },
  removeItem: (productId) => {
    const updated = get().items.filter(i => i.product.id !== productId);
    cartService.set(updated); set({ items: updated });
  },
  updateQty: (productId, qty) => {
    if (qty < 1) return get().removeItem(productId);
    const updated = get().items.map(i =>
      i.product.id === productId ? { ...i, quantity: qty } : i
    );
    cartService.set(updated); set({ items: updated });
  },
  clearCart: () => { cartService.clear(); set({ items: [] }); },
  total: () => get().items.reduce((s, i) => s + i.product.price * i.quantity, 0),
  count: () => get().items.reduce((s, i) => s + i.quantity, 0),
}));

// ─── Auth Store ───────────────────────────────────────────────────────────────
interface AuthStore {
  user: User | null;
  setUser: (u: User | null) => void;
  logout: () => void;
}
export const useAuthStore = create<AuthStore>((set) => ({
  user: userService.getCurrent(),
  setUser: (user) => { userService.setCurrent(user); set({ user }); },
  logout: () => { userService.logout(); set({ user: null }); },
}));

// ─── Filter Store ─────────────────────────────────────────────────────────────
interface FilterStore {
  filters: FilterState;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;
}
const defaultFilters: FilterState = {
  brands: [], categories: [], movements: [],
  priceMin: 0, priceMax: 1000000,
  rating: 0, sortBy: 'newest', search: '',
};
export const useFilterStore = create<FilterStore>((set) => ({
  filters: defaultFilters,
  setFilter: (key, value) => set(s => ({ filters: { ...s.filters, [key]: value } })),
  resetFilters: () => set({ filters: defaultFilters }),
}));

// ─── Language Store ───────────────────────────────────────────────────────────
type Lang = 'en' | 'ar';
interface LangStore {
  lang: Lang;
  toggleLang: () => void;
}
export const useLangStore = create<LangStore>((set) => ({
  lang: (localStorage.getItem('horology_lang') as Lang) || 'en',
  toggleLang: () => set(s => {
    const next: Lang = s.lang === 'en' ? 'ar' : 'en';
    localStorage.setItem('horology_lang', next);
    // Apply to <html> element for dir + font
    document.documentElement.lang = next;
    document.documentElement.dir  = next === 'ar' ? 'rtl' : 'ltr';
    return { lang: next };
  }),
}));
