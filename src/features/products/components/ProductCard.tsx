import { Link } from 'react-router-dom';
import { Product } from '../../../types';
import { formatPrice } from '../../../utils';
import { useCartStore, useLangStore } from '../../../store';
import { t } from '../../../utils/i18n';

interface Props {
  product: Product;
  compact?: boolean; // smaller version for carousel
}

export default function ProductCard({ product, compact = false }: Props) {
  const { addItem } = useCartStore();
  const { lang } = useLangStore();

  const name = lang === 'ar' && product.nameAr ? product.nameAr : product.name;

  return (
    <div className="group cursor-pointer">
      <div className={`relative overflow-hidden bg-surface-container-low mb-4 ${compact ? 'aspect-[3/4]' : 'aspect-[3/4] mb-5'}`}>
        {/* Badges */}
        <div className={`absolute top-3 left-3 z-10 flex flex-col gap-1.5 ${lang === 'ar' ? 'left-auto right-3' : ''}`}>
          {product.isNew && (
            <span className={`bg-primary text-on-primary font-body font-bold uppercase tracking-widest ${compact ? 'text-[8px] px-2 py-0.5' : 'text-[10px] px-3 py-1'}`}>
              {t(lang, 'newArrival')}
            </span>
          )}
          {product.isLimited && (
            <span className={`bg-tertiary-container text-on-tertiary-container font-body font-bold uppercase tracking-widest ${compact ? 'text-[8px] px-2 py-0.5' : 'text-[10px] px-3 py-1'}`}>
              {t(lang, 'limited')}
            </span>
          )}
        </div>

        <img
          src={product.images[0]}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-all duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Link
            to={`/collections/${product.id}`}
            className={`bg-white text-primary font-body font-bold uppercase tracking-widest shadow-xl hover:bg-primary hover:text-white transition-colors ${compact ? 'px-4 py-1.5 text-[10px]' : 'px-6 py-2 text-xs'}`}
          >
            {t(lang, 'quickView')}
          </Link>
        </div>
      </div>

      <Link to={`/collections/${product.id}`} className="block space-y-1">
        <p className={`font-body font-semibold uppercase tracking-[0.15em] text-on-surface-variant ${compact ? 'text-[10px]' : 'text-xs'}`}>
          {product.brand}
        </p>
        <h3 className={`font-body font-semibold text-on-surface group-hover:text-secondary transition-colors leading-tight ${compact ? 'text-sm' : 'text-base'}`}>
          {name}
        </h3>
        {!compact && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <span key={i} className={`text-[11px] ${i < Math.floor(product.rating) ? 'text-secondary' : 'text-outline-variant'}`}>★</span>
              ))}
            </div>
            <span className="text-[10px] text-on-surface-variant">({product.reviewCount})</span>
          </div>
        )}
        <p className={`text-secondary font-bold ${compact ? 'text-xs' : 'text-sm'}`}>{formatPrice(product.price)}</p>
      </Link>

      <button
        onClick={() => addItem(product)}
        className={`mt-2 w-full border border-outline-variant/50 font-body font-bold uppercase tracking-widest text-on-surface-variant hover:bg-primary hover:text-on-primary hover:border-primary transition-all duration-300 ${compact ? 'py-1.5 text-[9px]' : 'py-2 text-xs'}`}
      >
        {t(lang, 'addToCart')}
      </button>
    </div>
  );
}
