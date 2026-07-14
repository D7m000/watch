import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/storage';
import { useLangStore } from '../store';
import { t } from '../utils/i18n';
import { useFilterStore } from '../store';

// Brand logos / accent colors / descriptions
const BRAND_META: Record<string, { founded: string; country: string; tagline: string; taglineAr: string; color: string }> = {
  'Patek Philippe':         { founded: '1839', country: 'Geneva, Switzerland', tagline: 'You never actually own a Patek Philippe.',           taglineAr: 'أنت لا تمتلك باتيك فيليب حقاً.',                     color: '#1a1a2e' },
  'Vacheron Constantin':    { founded: '1755', country: 'Geneva, Switzerland', tagline: 'One of few. One of the best. One of your own.',       taglineAr: 'واحد من القلة. واحد من الأفضل.',                      color: '#2d1b00' },
  'Audemars Piguet':        { founded: '1875', country: 'Le Brassus, Switzerland', tagline: 'To break the rules, you must first master them.', taglineAr: 'لكسر القواعد، يجب أن تتقنها أولاً.',                 color: '#0d1b2a' },
  'Rolex':                  { founded: '1905', country: 'Geneva, Switzerland', tagline: 'A crown for every achievement.',                      taglineAr: 'تاج لكل إنجاز.',                                      color: '#1a3c2e' },
  'Cartier':                { founded: '1847', country: 'Paris, France',       tagline: 'The jeweler of kings and the king of jewelers.',      taglineAr: 'مجوهراتي الملوك وملك المجوهرين.',                    color: '#2a0a0a' },
  'A. Lange & Söhne':       { founded: '1845', country: 'Glashütte, Germany',  tagline: 'Precision engineering, beautifully expressed.',       taglineAr: 'هندسة الدقة بتعبير جميل.',                           color: '#1c1c1c' },
  'Vacheron Series':        { founded: '1994', country: 'Geneva, Switzerland', tagline: 'Contemporary elegance meets timeless craft.',          taglineAr: 'الأناقة المعاصرة تلتقي بالحرفية الخالدة.',           color: '#2c1a0e' },
  'Breguet':                { founded: '1775', country: 'Paris / Le Locle',    tagline: 'The original master of complications.',               taglineAr: 'المعلم الأصلي في التعقيدات الساعاتية.',              color: '#12203a' },
};

interface BrandInfo {
  name: string;
  count: number;
  image: string;
  meta: typeof BRAND_META[string];
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<BrandInfo[]>([]);
  const { lang } = useLangStore();
  const { setFilter, resetFilters } = useFilterStore();
  const navigate = useNavigate();

  useEffect(() => {
    const products = productService.getAll();
    // Build unique brands from actual products
    const map: Record<string, { count: number; image: string }> = {};
    products.forEach(p => {
      if (!map[p.brand]) map[p.brand] = { count: 0, image: p.images[0] };
      map[p.brand].count++;
      if (!map[p.brand].image) map[p.brand].image = p.images[0];
    });
    const result: BrandInfo[] = Object.entries(map).map(([name, data]) => ({
      name,
      count: data.count,
      image: data.image,
      meta: BRAND_META[name] ?? {
        founded: '–', country: '–',
        tagline: `${data.count} exceptional timepieces.`,
        taglineAr: `${data.count} ساعة استثنائية.`,
        color: '#1a1a1a',
      },
    }));
    setBrands(result);
  }, []);

  const handleViewBrand = (brandName: string) => {
    resetFilters();
    setFilter('brands', [brandName]);
    navigate('/collections');
  };

  return (
    <div className="pt-36 pb-32 px-5 md:px-16 max-w-[1440px] mx-auto">
      {/* Header */}
      <header className="mb-20 max-w-2xl">
        <h1 className="font-display text-5xl font-bold mb-6 leading-tight">
          {t(lang, 'brandsTitle')}
        </h1>
        <p className="font-body text-base text-on-surface-variant leading-relaxed">
          {t(lang, 'brandsDesc')}
        </p>
      </header>

      {brands.length === 0 ? (
        <div className="text-center py-24">
          <span className="material-symbols-outlined text-5xl text-outline-variant block mb-4">watch</span>
          <p className="font-body text-on-surface-variant">
            {lang === 'ar' ? 'لا توجد علامات تجارية بعد. أضف منتجات من لوحة الإدارة.' : 'No brands yet. Add products from the Admin panel.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="group relative overflow-hidden cursor-pointer"
              onClick={() => handleViewBrand(brand.name)}
            >
              {/* Background image */}
              <div className="aspect-[4/3] relative overflow-hidden">
                <img
                  src={brand.image}
                  alt={brand.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                {/* Gradient overlay */}
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: `linear-gradient(to top, ${brand.meta.color}ee 0%, ${brand.meta.color}88 50%, transparent 100%)`,
                  }}
                />

                {/* Content overlay */}
                <div className="absolute inset-0 flex flex-col justify-end p-7">
                  {/* Founded badge */}
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-white/60 font-body text-[10px] uppercase tracking-[0.2em]">
                      Est. {brand.meta.founded}
                    </span>
                    <span className="w-4 h-px bg-white/30" />
                    <span className="text-white/60 font-body text-[10px]">{brand.meta.country}</span>
                  </div>

                  {/* Brand name */}
                  <h2 className="font-display text-2xl font-bold text-white mb-2 leading-tight">
                    {brand.name}
                  </h2>

                  {/* Tagline */}
                  <p className="font-body text-sm text-white/70 leading-relaxed mb-4 line-clamp-2">
                    {lang === 'ar' ? brand.meta.taglineAr : brand.meta.tagline}
                  </p>

                  {/* CTA */}
                  <div className="flex items-center justify-between">
                    <span className="font-body text-xs text-white/50 uppercase tracking-widest">
                      {brand.count} {lang === 'ar' ? 'ساعة' : brand.count === 1 ? 'timepiece' : 'timepieces'}
                    </span>
                    <span className="flex items-center gap-2 font-body text-xs font-bold uppercase tracking-widest text-white opacity-0 group-hover:opacity-100 transition-all duration-400 translate-x-2 group-hover:translate-x-0">
                      {t(lang, 'viewCollection')}
                      <span className="material-symbols-outlined text-sm" style={{ direction: 'ltr' }}>
                        {lang === 'ar' ? 'arrow_back' : 'arrow_forward'}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom border accent */}
              <div
                className="h-0.5 w-0 group-hover:w-full transition-all duration-500"
                style={{ backgroundColor: brand.meta.color === '#1a1a2e' ? '#c9a96e' : brand.meta.color }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
