import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productService } from '../services/storage';
import { Product, CATEGORY_LABELS, MOVEMENT_LABELS } from '../types';
import { formatPrice } from '../utils';
import { useCartStore } from '../store';
import { useLangStore } from '../store';
import { t } from '../utils/i18n';
import ProductCard from '../features/products/components/ProductCard';

const specLabels: Record<string, { en: string; ar: string }> = {
  Caliber: { en: 'Caliber', ar: 'العيار' },
  Display: { en: 'Display', ar: 'العرض' },
  Diameter: { en: 'Diameter', ar: 'القطر' },
  Thickness: { en: 'Thickness', ar: 'السُمك' },
  Parts: { en: 'Parts', ar: 'المكوّنات' },
  'Power Reserve': { en: 'Power Reserve', ar: 'احتياطي الطاقة' },
  'Case Back': { en: 'Case Back', ar: 'ظهر الهيكل' },
  Dial: { en: 'Dial', ar: 'الميناء' },
  'Water Resistance': { en: 'Water Resistance', ar: 'مقاومة الماء' },
  Strap: { en: 'Strap', ar: 'السوار' },
  Bracelet: { en: 'Bracelet', ar: 'السوار المعدني' },
  Material: { en: 'Material', ar: 'الخامة' },
  Complications: { en: 'Complications', ar: 'التعقيدات' },
  Bezel: { en: 'Bezel', ar: 'الإطار' },
  Finishing: { en: 'Finishing', ar: 'التشطيب' },
  Plate: { en: 'Plate', ar: 'الصفيحة' },
  Clasp: { en: 'Clasp', ar: 'المشبك' },
};

const specValues: Record<string, { en: string; ar: string }> = {
  automatic: { en: 'Automatic', ar: 'أوتوماتيكية' },
  manual: { en: 'Manual wind', ar: 'تعبئة يدوية' },
  quartz: { en: 'Quartz', ar: 'كوارتز' },
  '18k Yellow Gold': { en: '18k Yellow Gold', ar: 'ذهب أصفر عيار 18' },
  '18k Rose Gold': { en: '18k Rose Gold', ar: 'ذهب وردي عيار 18' },
  '18k White Gold': { en: '18k White Gold', ar: 'ذهب أبيض عيار 18' },
  'Stainless Steel': { en: 'Stainless Steel', ar: 'فولاذ مقاوم للصدأ' },
  Oystersteel: { en: 'Oystersteel', ar: 'فولاذ أويستر' },
  'Jumping digital': { en: 'Jumping digital', ar: 'عرض رقمي قافز' },
  'German silver': { en: 'German silver', ar: 'فضة ألمانية' },
  'Côtes de Genève + hand-engraved': { en: 'Côtes de Genève + hand-engraved', ar: 'خطوط جنيف + نقش يدوي' },
  'L043.1 Manual-winding': { en: 'L043.1 Manual-winding', ar: 'L043.1 بتعبئة يدوية' },
};

function localizeSpec(label: string, value: string, lang: 'en' | 'ar') {
  const translatedValue = specValues[value]?.[lang]
    ?? (lang === 'ar'
      ? value
        .replace(/(\d+)\s+hours?/g, '$1 ساعة')
        .replace('Self-winding', 'ذاتي التعبئة')
        .replace('Manual-winding', 'بتعبئة يدوية')
      : value);

  return {
    label: specLabels[label]?.[lang] ?? label,
    value: translatedValue,
  };
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImg, setSelectedImg] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem } = useCartStore();
  const { lang } = useLangStore();

  useEffect(() => {
    if (!id) return;
    const p = productService.getById(id);
    if (!p) { navigate('/collections'); return; }
    setProduct(p);
    setSelectedImg(0);
    const all = productService.getAll();
    setRelated(all.filter(x => x.id !== id && x.category === p.category).slice(0, 4));
  }, [id]);

  if (!product) return <div className="pt-36 text-center text-on-surface-variant font-body">Loading...</div>;

  const handleAddToCart = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="pt-28">
      {/* Breadcrumb */}
      <div className="px-5 md:px-16 max-w-[1440px] mx-auto mb-8">
        <nav className="flex items-center gap-2 font-body text-xs text-on-surface-variant">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <Link to="/collections" className="hover:text-primary transition-colors">Collections</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-primary">{product.name}</span>
        </nav>
      </div>

      {/* Main */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-16 mb-32">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Gallery */}
          <div className="md:col-span-7 flex flex-col gap-5">
            <div className="aspect-[4/5] bg-surface-container-low relative overflow-hidden group cursor-zoom-in" onClick={() => setZoomed(true)}>
              <img src={product.images[selectedImg]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="bg-white/90 px-3 py-1 font-body text-xs text-on-surface">Zoom</span>
              </div>
              {product.images.length > 1 && (
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
                  {product.images.map((_, i) => (
                    <button key={i} onClick={e => { e.stopPropagation(); setSelectedImg(i); }}
                      className={`w-2 h-2 rounded-full transition-all ${i === selectedImg ? 'bg-primary scale-125' : 'bg-outline-variant'}`} />
                  ))}
                </div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-3 gap-4">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImg(i)}
                    className={`aspect-square bg-surface-container-low overflow-hidden border-2 transition-all ${i === selectedImg ? 'border-primary' : 'border-transparent'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="md:col-span-5 flex flex-col justify-center">
            <div className="md:sticky md:top-32">
              <span className="font-body text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-4 block">{product.brand}</span>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mb-5 leading-tight">{product.name}</h1>
              {/* Arabic name subtitle */}
              {product.nameAr && (
                <p className="font-body text-sm text-on-surface-variant mb-3" dir="rtl">{product.nameAr}</p>
              )}
              <div className="flex items-center gap-2 mb-5">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={`${i < Math.floor(product.rating) ? 'text-secondary' : 'text-outline-variant'}`}>★</span>
                  ))}
                </div>
                <span className="font-body text-sm text-on-surface-variant">({product.reviewCount} reviews)</span>
              </div>
              <p className="font-body text-sm text-on-surface-variant mb-8 leading-relaxed">{product.description}</p>
              <div className="mb-9">
                <span className="font-display text-3xl font-semibold text-primary">{formatPrice(product.price)}</span>
                <span className="font-body text-xs text-on-surface-variant ml-2">Estimated MSRP</span>
              </div>
              <div className="flex flex-wrap gap-2 mb-8">
                {product.isNew && <span className="bg-primary text-on-primary text-[10px] font-body font-bold uppercase tracking-widest px-3 py-1">New Arrival</span>}
                {product.isLimited && <span className="bg-tertiary-container text-on-tertiary-container text-[10px] font-body font-bold uppercase tracking-widest px-3 py-1">Limited</span>}
                <span className="bg-surface-container-low text-on-surface-variant text-[10px] font-body uppercase tracking-widest px-3 py-1">{MOVEMENT_LABELS[product.movement]}</span>
                <span className="bg-surface-container-low text-on-surface-variant text-[10px] font-body uppercase tracking-widest px-3 py-1">{CATEGORY_LABELS[product.category]}</span>
              </div>
              <p className={`font-body text-xs mb-6 ${product.stock > 3 ? 'text-green-600' : product.stock > 0 ? 'text-secondary' : 'text-error'}`}>
                {product.stock > 3 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'}
              </p>
              <div className="flex flex-col gap-4">
                <button onClick={handleAddToCart} disabled={product.stock === 0}
                  className={`w-full py-5 font-body text-xs font-bold uppercase tracking-widest transition-all duration-300 active:scale-[0.98] ${added ? 'bg-green-600 text-white' : product.stock === 0 ? 'bg-outline-variant text-white cursor-not-allowed' : 'bg-primary text-on-primary hover:bg-on-surface-variant'}`}>
                  {added ? '✓ Added to Cart' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
                <button className="w-full border border-outline py-5 text-primary font-body text-xs font-bold uppercase tracking-widest hover:bg-surface-container-high transition-colors active:scale-[0.98]">
                  Book a Private Viewing
                </button>
              </div>
              <div className="mt-10 flex items-center gap-6 py-5 border-y border-outline-variant/20">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">verified_user</span>
                  <span className="font-body text-[11px] font-bold uppercase">Authenticity Guaranteed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">local_shipping</span>
                  <span className="font-body text-[11px] font-bold uppercase">Insured Shipping</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="bg-surface-container-low py-20 md:py-24" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="max-w-[1440px] mx-auto px-5 md:px-16">
          <div className="max-w-3xl mb-10 md:mb-12">
            <span className="font-body text-[11px] font-bold uppercase tracking-[0.2em] text-secondary block mb-3">{product.brand}</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-primary mb-3">{t(lang, 'technicalDetails')}</h2>
            <p className="font-body text-sm md:text-base text-on-surface-variant">{t(lang, 'precisionDesc')}</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-7">
            <div className="bg-surface border border-outline-variant/20 p-6 md:p-8 shadow-[0_12px_35px_rgba(28,28,30,0.04)]">
              <div className="flex items-center gap-3 pb-5 mb-2 border-b border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary">settings</span>
                <h3 className="font-body text-xs font-bold uppercase tracking-widest text-primary">{t(lang, 'movementAndCase')}</h3>
              </div>
              <div>
                {[
                  [t(lang, 'movementLabel'), specValues[product.movement][lang]],
                  [t(lang, 'materialLabel'), localizeSpec('', product.material, lang).value],
                  [t(lang, 'caseDiameter'), `${product.caseDiameter} mm`],
                  [t(lang, 'waterResistance'), `${product.waterResistance} m`],
                  [t(lang, 'powerReserve'), localizeSpec('', product.powerReserve, lang).value],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-5 items-center py-4 border-b last:border-b-0 border-outline-variant/15">
                    <span className="text-on-surface-variant font-body text-sm">{label}</span>
                    <bdi className="font-body text-sm font-semibold text-primary text-end">{value}</bdi>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-surface border border-outline-variant/20 p-6 md:p-8 shadow-[0_12px_35px_rgba(28,28,30,0.04)]">
              <div className="flex items-center gap-3 pb-5 mb-2 border-b border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary">tune</span>
                <h3 className="font-body text-xs font-bold uppercase tracking-widest text-primary">{t(lang, 'additionalDetails')}</h3>
              </div>
              <div>
                {Object.entries(product.specs).map(([rawLabel, rawValue]) => {
                  const { label, value } = localizeSpec(rawLabel, rawValue, lang);
                  return (
                  <div key={rawLabel} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-5 items-start py-4 border-b last:border-b-0 border-outline-variant/15">
                    <span className="text-on-surface-variant font-body text-sm">{label}</span>
                    <bdi className="font-body text-sm font-semibold text-primary text-end leading-relaxed">{value}</bdi>
                  </div>
                )})}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="py-24 max-w-[1440px] mx-auto px-5 md:px-16 border-t border-outline-variant/20">
          <h2 className="font-display text-3xl font-semibold text-primary mb-12">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Zoom Modal */}
      {zoomed && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4" onClick={() => setZoomed(false)}>
          <button className="absolute top-5 right-5 material-symbols-outlined text-white text-3xl">close</button>
          <img src={product.images[selectedImg]} alt={product.name} className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </div>
  );
}
