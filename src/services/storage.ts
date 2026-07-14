import { Product, Order, User, CartItem } from '../types';

const KEYS = {
  PRODUCTS: 'horology_products',
  ORDERS: 'horology_orders',
  USERS: 'horology_users',
  CART: 'horology_cart',
  CURRENT_USER: 'horology_current_user',
  PROMO_CODES: 'horology_promos',
};

function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const productService = {
  getAll: (): Product[] => getItem<Product[]>(KEYS.PRODUCTS, []),
  getById: (id: string): Product | undefined =>
    productService.getAll().find(p => p.id === id),
  save: (product: Product): void => {
    const all = productService.getAll();
    const idx = all.findIndex(p => p.id === product.id);
    idx >= 0 ? (all[idx] = product) : all.push(product);
    setItem(KEYS.PRODUCTS, all);
  },
  delete: (id: string): void =>
    setItem(KEYS.PRODUCTS, productService.getAll().filter(p => p.id !== id)),
  seed: (products: Product[]): void => {
    if (!localStorage.getItem(KEYS.PRODUCTS)) setItem(KEYS.PRODUCTS, products);
  },
};

export const orderService = {
  getAll: (): Order[] => getItem<Order[]>(KEYS.ORDERS, []),
  getById: (id: string): Order | undefined =>
    orderService.getAll().find(o => o.id === id),
  save: (order: Order): void => {
    const all = orderService.getAll();
    const idx = all.findIndex(o => o.id === order.id);
    idx >= 0 ? (all[idx] = order) : all.push(order);
    setItem(KEYS.ORDERS, all);
  },
  updateStatus: (id: string, status: Order['status']): void => {
    const order = orderService.getById(id);
    if (order) orderService.save({ ...order, status });
  },
};

export const userService = {
  getAll: (): User[] => getItem<User[]>(KEYS.USERS, []),
  getByEmail: (email: string): User | undefined =>
    userService.getAll().find(u => u.email === email),
  save: (user: User): void => {
    const all = userService.getAll();
    const idx = all.findIndex(u => u.id === user.id);
    idx >= 0 ? (all[idx] = user) : all.push(user);
    setItem(KEYS.USERS, all);
  },
  getCurrent: (): User | null => getItem<User | null>(KEYS.CURRENT_USER, null),
  setCurrent: (user: User | null): void => setItem(KEYS.CURRENT_USER, user),
  logout: (): void => localStorage.removeItem(KEYS.CURRENT_USER),
};

export const cartService = {
  get: (): CartItem[] => getItem<CartItem[]>(KEYS.CART, []),
  set: (items: CartItem[]): void => setItem(KEYS.CART, items),
  clear: (): void => localStorage.removeItem(KEYS.CART),
};

const DEFAULT_PROMOS: Record<string, number> = {
  HOROLOGY10: 0.10,
  LUXURY20: 0.20,
  WATCH5: 0.05,
};
export const promoService = {
  getAll: (): Record<string, number> =>
    getItem<Record<string, number>>(KEYS.PROMO_CODES, DEFAULT_PROMOS),
  validate: (code: string): number | null => {
    const promos = promoService.getAll();
    return promos[code.toUpperCase()] ?? null;
  },
};
