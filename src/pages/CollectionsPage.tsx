import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/storage';
import { Product, FilterState, CATEGORY_LABELS, MOVEMENT_LABELS } from '../types';
import { useFilterStore, useLangStore } from '../store';
import ProductCard from '../features/products/components/ProductCard';
import { t } from '../utils/i18n';

const ITEMS_PER_PAGE = 6;

const PRICE_RANGES = [
  { labelEn: 'Under $20,000',        labelAr: 'أقل من $20,000',         min: 0,      max: 20000  },
  { labelEn: '$20,000 – $50,000',    labelAr: '$20,000 – $50,000',      min: 20000,  max: 50000  },
  { labelEn: '$50,000 – $100,000',   labelAr: '$50,000 – $100,000',     min: 50000,  max: 100000 },
  { labelEn: 'Over $100,000',        labelAr: 'أكثر من $100,000',       min: 100000, max: 1000000},
];

export default function CollectionsPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { filters, setFilter, resetFilters } = useFilterStore();
  const { lang } = useLangStore();

  // Unique brands from actual data
  const availableBrands = useMemo(() => {
    const brands = new Set(products.map(p => p.brand));
    return Array.from(brands).sort();
  }, [products]);

  useEffect(() => { setProducts(productService.getAll()); }, []);

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) setFilter('categories', [cat]);
    setPage(1);
  }, [searchParams]);

  const filtered = useMemo(() => {
    let result = [...products];
    if (filters.brands.length > 0) result = result.filter(p => filters.brands.includes(p.brand));
    if (filters.categories.length > 0) result = result.filter(p => filters.categories.includes(p.category));
    if (filters.movements.length > 0) result = result.filter(p => filters.movements.includes(p.movement));
    result = result.filter(p => p.price >= filters.priceMin && p.price <= filters.priceMax);
    switch (filters.sortBy) {
      case 'price_asc':  result.sort((a, b) => a.price - b.price); break;
      case 'price_desc': result.sort((a, b) => b.price - a.price); break;
      default:           result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return result;
  }, [products, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated  = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const toggleArr = (key: 'brands' | 'categories' | 'movements', val: string) => {
    const arr = filters[key] as string[];
    setFilter(key, arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]);
    setPage(1);
  };

  const handleReset = () => { resetFilters(); setPage(1); };

  const CATEGORY_LABELS_TRANSLATED: Record<string, string> = {
    heritage: lang === 'ar' ? 'تراث' : 'Heritage',
    sport:    lang === 'ar' ? 'رياضي' : 'Sport',
    complications: lang === 'ar' ? 'تعقيدات' : 'Complications',
    dress:    lang === 'ar' ? 'رسمي' : 'Dress',
  };
  const MOVEMENT_LABELS_TRANSLATED: Record<string, string> = {
    automatic: lang === 'ar' ? 'أوتوماتيك' : 'Automatic',
    manual:    lang === 'ar' ? 'يدوي' : 'Manual Wind',
    quartz:    lang === 'ar' ? 'كوارتز' : 'Quartz',
  };
  // const BRAND_LABELS_TRANSLATED: Record<string, string> = {
  //   automatic: lang === 'ar' ? 'رولكس' : 'Rolex',
  //   manual:    lang === 'ar' ? 'ارماني' : 'Armani',
  //   quartz:    lang === 'ar' ? 'كوارتز' : 'Quartz',
  // };

  const Sidebar = () => (
    <div className="space-y-8">
      {/* Authenticity */}
      <div className="p-4 border border-secondary-container bg-surface-container-low flex items-start gap-3">
        <span className="material-symbols-outlined text-secondary text-xl flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
        <div>
          <span className="font-body text-xs font-bold uppercase text-primary block mb-1">{t(lang,'authenticityGuaranteed')}</span>
          <p className="text-[11px] leading-relaxed text-on-surface-variant">{t(lang,'authenticityDesc')}</p>
        </div>
      </div>

      {/* Brand */}
      <div>
        <h3 className="font-body text-xs font-bold uppercase tracking-widest mb-4">{t(lang,'brand')}</h3>
        <div className="space-y-3">
          {availableBrands.map(brand => (
            <label key={brand} className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={filters.brands.includes(brand)} onChange={() => toggleArr('brands', brand)}
                className="w-4 h-4 rounded-none border-outline accent-primary flex-shrink-0" />
              <span className={`font-body text-sm transition-colors ${filters.brands.includes(brand) ? 'text-primary font-semibold' : 'text-on-surface-variant group-hover:text-primary'}`}>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="font-body text-xs font-bold uppercase tracking-widest mb-4">{t(lang,'category')}</h3>
        <div className="space-y-3">
          {Object.entries(CATEGORY_LABELS_TRANSLATED).map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={filters.categories.includes(key)} onChange={() => toggleArr('categories', key)}
                className="w-4 h-4 rounded-none border-outline accent-primary flex-shrink-0" />
              <span className={`font-body text-sm transition-colors ${filters.categories.includes(key) ? 'text-primary font-semibold' : 'text-on-surface-variant group-hover:text-primary'}`}>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Movement */}
      <div>
        <h3 className="font-body text-xs font-bold uppercase tracking-widest mb-4">{t(lang,'movement')}</h3>
        <div className="space-y-3">
          {Object.entries(MOVEMENT_LABELS_TRANSLATED).map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer group">
              <input type="radio" name="movement" checked={filters.movements.includes(key)} onChange={() => { setFilter('movements', [key]); setPage(1); }}
                className="w-4 h-4 border-outline accent-primary flex-shrink-0" />
              <span className={`font-body text-sm transition-colors ${filters.movements.includes(key) ? 'text-primary font-semibold' : 'text-on-surface-variant group-hover:text-primary'}`}>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="font-body text-xs font-bold uppercase tracking-widest mb-4">{t(lang,'priceRange')}</h3>
        <div className="space-y-2">
          {PRICE_RANGES.map(range => (
            <label key={range.labelEn} className="flex items-center gap-3 cursor-pointer group">
              <input type="radio" name="price"
                onChange={() => { setFilter('priceMin', range.min); setFilter('priceMax', range.max); setPage(1); }}
                className="w-4 h-4 border-outline accent-primary flex-shrink-0" />
              <span className="font-body text-sm text-on-surface-variant group-hover:text-primary transition-colors">
                {lang === 'ar' ? range.labelAr : range.labelEn}
              </span>
            </label>
          ))}
        </div>
      </div>

      <button onClick={handleReset}
        className="w-full py-4 bg-primary text-on-primary font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors">
        {t(lang,'resetFilters')}
      </button>
    </div>
  );

  return (
    <div className="pt-36 pb-32 px-5 md:px-16 max-w-[1440px] mx-auto">
      <header className="mb-14">
        <h1 className="font-display text-4xl font-semibold mb-4">{t(lang,'curatedCollection')}</h1>
        <p className="font-body text-base text-on-surface-variant max-w-2xl leading-relaxed">{t(lang,'curatedCollectionDesc')}</p>
      </header>

      {/* Utility bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 mb-10 py-5 border-y border-outline-variant/10">
        <span className="font-body text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
          {filtered.length} {t(lang,'timepieces')}
        </span>
        <div className="flex items-center gap-6">
          <div className="relative">
            <select value={filters.sortBy}
              onChange={e => { setFilter('sortBy', e.target.value as FilterState['sortBy']); setPage(1); }}
              className="appearance-none bg-transparent border-none font-body text-xs font-bold uppercase tracking-widest pr-8 cursor-pointer focus:ring-0 outline-none">
              <option value="newest">{t(lang,'sortNewest')}</option>
              <option value="price_desc">{t(lang,'sortPriceHigh')}</option>
              <option value="price_asc">{t(lang,'sortPriceLow')}</option>
            </select>
            <span className="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant text-sm">expand_more</span>
          </div>
          <button className="md:hidden flex items-center gap-2 font-body text-xs font-bold uppercase tracking-widest" onClick={() => setSidebarOpen(true)}>
            <span className="material-symbols-outlined text-sm">tune</span>
            {t(lang,'filter')}
          </button>
        </div>
      </div>

      <div className="flex gap-10">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-60 flex-shrink-0 sticky top-36 self-start max-h-[calc(100vh-160px)] overflow-y-auto pb-4">
          <Sidebar />
        </aside>

        <div className="flex-grow">
          {paginated.length === 0 ? (
            <div className="text-center py-24">
              <span className="material-symbols-outlined text-5xl text-outline-variant block mb-4">watch</span>
              <p className="font-body text-on-surface-variant">{t(lang,'noMatch')}</p>
              <button onClick={handleReset} className="mt-4 text-secondary text-sm font-semibold hover:underline">{t(lang,'resetFilters')}</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
                {paginated.map(product => <ProductCard key={product.id} product={product} />)}
              </div>

              {/* Pagination */}
              <div className="mt-20 flex justify-center items-center gap-4">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-11 h-11 flex items-center justify-center border border-outline-variant/30 hover:border-primary hover:bg-primary hover:text-on-primary transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-sm" style={{ direction: 'ltr' }}>chevron_left</span>
                </button>
                <span className="font-body text-sm font-semibold px-4 text-on-surface-variant">
                  {lang === 'ar'
                    ? `صفحة ${page} من ${totalPages}`
                    : `Page ${page} of ${totalPages}`}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-11 h-11 flex items-center justify-center border border-outline-variant/30 hover:border-primary hover:bg-primary hover:text-on-primary transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-sm" style={{ direction: 'ltr' }}>chevron_right</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className={`absolute top-0 bottom-0 w-[85%] max-w-xs bg-surface p-6 shadow-xl overflow-y-auto ${lang === 'ar' ? 'right-0' : 'left-0'}`}>
            <div className="flex justify-between items-center mb-7">
              <h3 className="font-display text-xl font-semibold">{t(lang,'filters')}</h3>
              <button className="material-symbols-outlined" onClick={() => setSidebarOpen(false)}>close</button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}
    </div>
  );
}
