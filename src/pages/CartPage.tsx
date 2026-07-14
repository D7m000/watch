import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore , useFilterStore, useLangStore } from '../store';
import { formatPrice } from '../utils';
import { promoService } from '../services/storage';
import { t } from '../utils/i18n';

export default function CartPage() {
  const { items, removeItem, updateQty, total } = useCartStore();
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState<number | null>(null);
  const [promoError, setPromoError] = useState('');
  const navigate = useNavigate();
  const { lang } = useLangStore();

  const applyPromo = () => {
    const d = promoService.validate(promoCode);
    if (d !== null) { setDiscount(d); setPromoError(''); }
    else { setPromoError(t(lang, 'invalidPromo')); setDiscount(null); }
  };

  const subtotal = total();
  const discountAmount = discount ? subtotal * discount : 0;
  const finalTotal = subtotal - discountAmount;

  if (items.length === 0) return (
    <div className="pt-36 pb-32 px-5 md:px-16 max-w-[1440px] mx-auto text-center">
      <span className="material-symbols-outlined text-6xl text-outline-variant block mb-5">shopping_bag</span>
      <h1 className="font-display text-3xl font-semibold mb-4">{t(lang , "emptyBagTitle")}</h1>
      <p className="font-body text-sm text-on-surface-variant mb-8">{t(lang , "emptyBagDesc")}</p>
      <Link to="/collections" className="inline-block bg-primary text-on-primary px-10 py-4 font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors">
        {t(lang , "exploreCollection")}
      </Link>
    </div>
  );

  return (
    <div className="pt-36 mb-32 px-5 md:px-16 max-w-[1440px] mx-auto">
      <header className="mb-12">
        <h1 className="font-display text-4xl font-semibold mb-2">{t(lang , "shoppingBag")}</h1>
        <p className="font-body text-sm text-on-surface-variant">{items.length} {t(lang, items.length === 1 ? "item" : "items")} {t(lang , "yourColliction")}</p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Items */}
        <div className="lg:col-span-8 space-y-8">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="group grid grid-cols-1 md:grid-cols-4 gap-6 pb-8 border-b border-outline-variant/20">
              <div className="md:col-span-1 bg-surface-container overflow-hidden aspect-[4/5]">
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="md:col-span-3 flex flex-col justify-between">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <Link to={`/collections/${product.id}`}>
                      <h3 className="font-display text-xl font-semibold mb-1 hover:text-secondary transition-colors">{product.name}</h3>
                    </Link>
                    <p className="font-body text-xs text-on-surface-variant uppercase tracking-wider mb-2">{product.brand}</p>
                    <p className="font-body text-sm text-on-surface-variant line-clamp-2 max-w-md">{product.description}</p>
                  </div>
                  <p className="font-display text-xl font-semibold whitespace-nowrap">{formatPrice(product.price * quantity)}</p>
                </div>
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center border border-outline-variant/30 overflow-hidden">
                    <button onClick={() => updateQty(product.id, quantity - 1)} className="px-4 py-2 hover:bg-surface-container-high transition-colors">
                      <span className="material-symbols-outlined text-[18px]">remove</span>
                    </button>
                    <span className="px-5 font-body font-bold text-sm">{quantity}</span>
                    <button onClick={() => updateQty(product.id, quantity + 1)} className="px-4 py-2 hover:bg-surface-container-high transition-colors">
                      <span className="material-symbols-outlined text-[18px]">add</span>
                    </button>
                  </div>
                  <button onClick={() => removeItem(product.id)} className="flex items-center gap-2 font-body text-xs uppercase tracking-widest text-on-surface-variant hover:text-error transition-colors">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                    {t(lang , "remove")}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {/* Trust badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
            {[
              {
                icon: 'local_shipping',
                title: 'insuredShipping',
                sub: 'complimentaryWorldwide',
              },
              {
                icon: 'verified_user',
                title: 'certifiedAuthentic',
                sub: 'expertlyInspected',
              },
              {
                icon: 'workspace_premium',
                title: 'warrantyTitle',
                sub: 'fullGlobalCoverage',
              },
            ].map((b) => (
              <div key={b.title} className="flex items-center gap-4 p-5 bg-surface-container-low">
                <span className="material-symbols-outlined text-secondary text-xl">
                  {b.icon}
                </span>

                <div>
                  <p className="font-body font-bold text-xs uppercase tracking-tight">
                    {t(lang, b.title)}
                  </p>

                  <p className="font-body text-on-surface-variant text-xs">
                    {t(lang, b.sub)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 sticky top-32">
          <div className="bg-surface-container-low p-8 shadow-sm">
            <h2 className="font-display text-2xl font-semibold mb-8">{t(lang , "summary")}</h2>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center text-on-surface-variant font-body text-sm">
                <span>{t(lang , "subtotal")}</span><span>{formatPrice(subtotal)}</span>
              </div>
              {discount && (
                <div className="flex justify-between items-center font-body text-sm text-green-600">
                  <span>Discount ({(discount * 100).toFixed(0)}%)</span>
                  <span>– {formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-on-surface-variant font-body text-sm">
                <span>{t(lang , "estimatedShipping")}</span><span className="text-secondary font-semibold">{t(lang ,"free")}</span>
              </div>
              <div className="flex justify-between items-center text-on-surface-variant font-body text-sm">
                <span>{t(lang ,"taxes")}</span><span>{t(lang , "calculatedAtCheckout")}</span>
              </div>
            </div>
            <div className="mb-8">
              <label className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-3">{t(lang , "promoCode")}</label>
              <div className="flex gap-2">
                <input value={promoCode} onChange={e => setPromoCode(e.target.value)} placeholder={t(lang , "enterCode")}
                  className="flex-grow bg-white border border-outline-variant/30 px-4 py-3 focus:outline-none focus:border-primary transition-colors rounded-none text-sm font-body" />
                <button onClick={applyPromo} className="bg-primary text-on-primary px-5 py-3 font-body text-xs font-bold uppercase hover:opacity-90 transition-opacity">
                  {t(lang , "apply")}
                </button>
              </div>
              {promoError && <p className="text-error text-xs mt-2 font-body">{promoError}</p>}
              {discount && <p className="text-green-600 text-xs mt-2 font-body">✓ Discount applied!</p>}
            </div>
            <div className="border-t border-outline-variant/20 pt-5 mb-8">
              <div className="flex justify-between items-baseline">
                <span className="font-display text-lg font-semibold">{t(lang , "total")}</span>
                <span className="font-display text-2xl font-semibold">{formatPrice(finalTotal)}</span>
              </div>
            </div>
            <div className="space-y-4">
              <button onClick={() => navigate('/checkout', { state: { discount, discountAmount, finalTotal } })}
                className="w-full bg-primary text-on-primary py-5 font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface transition-colors">
                {t(lang , "proceedToCheckout")}
              </button>
              <Link to="/collections" className="block text-center font-body text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors py-2">
                {t(lang , "continueShopping")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
