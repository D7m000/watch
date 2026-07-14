export interface Product {
  id: string;
  name: string;
  nameAr: string;
  brand: string;
  description: string;
  descAr: string;
  price: number;
  images: string[];
  category: 'heritage' | 'sport' | 'complications' | 'dress';
  movement: 'automatic' | 'manual' | 'quartz';
  material: string;
  caseDiameter: number;
  waterResistance: number;
  powerReserve: string;
  stock: number;
  isNew: boolean;
  isLimited: boolean;
  rating: number;
  reviewCount: number;
  specs: Record<string, string>;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  createdAt: string;
  discount?: number;
  discountAmount?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
  orders: string[];
  createdAt: string;
}

export interface FilterState {
  brands: string[];
  categories: string[];
  movements: string[];
  priceMin: number;
  priceMax: number;
  rating: number;
  sortBy: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  search: string;
}

export const CATEGORY_LABELS: Record<string, string> = {
  heritage: 'Heritage',
  sport: 'Sport',
  complications: 'Complications',
  dress: 'Dress',
};

export const MOVEMENT_LABELS: Record<string, string> = {
  automatic: 'Automatic',
  manual: 'Manual Wind',
  quartz: 'Quartz',
};
