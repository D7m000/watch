import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { orderService } from '../services/storage';
import { Order } from '../types';
import { formatPrice } from '../utils';
import { t } from '../utils/i18n';
import { useLangStore } from '../store';

export default function ConfirmationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = useLangStore();
  const [order, setOrder] = useState<Order | null>(null);
  const orderId = (location.state as { orderId?: string } | null)?.orderId;

  useEffect(() => {
    if (!orderId) { navigate('/'); return; }
    const savedOrder = orderService.getById(orderId);
    if (savedOrder) setOrder(savedOrder);
  }, [orderId, navigate]);

  if (!order) return null;

  const orderDate = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  }).format(new Date(order.createdAt));

  const statuses = [
    { icon: 'receipt_long', label: 'confirmed' },
    { icon: 'inventory_2', label: 'preparing' },
    { icon: 'local_shipping', label: 'shipped' },
    { icon: 'home', label: 'delivered' },
  ];

  return (
    <div className="pt-28 sm:pt-36 pb-20 sm:pb-32 px-4 sm:px-6 md:px-16 max-w-2xl mx-auto text-center">
      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8">
        <span className="material-symbols-outlined text-on-primary text-3xl sm:text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-4">{t(lang, 'orderConfirmed')}</h1>
      <p className="font-body text-sm text-on-surface-variant mb-2">{t(lang, 'thankYou')} {order.customerName}. {lang === 'ar' ? 'سنتواصل معك قريبًا.' : "We'll be in touch shortly."}</p>
      <p className="font-body text-xs text-on-surface-variant mb-8 sm:mb-10">{t(lang, 'confirmationSent')} <bdi dir="ltr">{order.customerEmail}</bdi></p>

      <div className="bg-surface-container-low p-5 sm:p-8 text-start mb-8">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4 items-center mb-5">
          <span className="font-body text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-widest text-on-surface-variant">{t(lang, 'orderNumber')}</span>
          <span className="font-body text-xs font-bold text-primary text-end" dir="ltr">#{order.id.slice(0, 8).toUpperCase()}</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4 items-center mb-5">
          <span className="font-body text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-widest text-on-surface-variant">{t(lang, 'date')}</span>
          <span className="font-body text-xs text-end">{orderDate}</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4 items-start mb-5">
          <span className="font-body text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-widest text-on-surface-variant">{t(lang, 'deliveryAddress')}</span>
          <span className="font-body text-xs text-end break-words">{order.address}</span>
        </div>
        <div className="border-t border-outline-variant/20 pt-5 space-y-4">
          {order.items.map(({ product, quantity }) => (
            <div key={product.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center">
              <span className="font-body text-sm text-on-surface-variant break-words">{lang === 'ar' && product.nameAr ? product.nameAr : product.name} <bdi>×{quantity}</bdi></span>
              <span className="font-body text-sm font-semibold whitespace-nowrap" dir="ltr">{formatPrice(product.price * quantity)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-outline-variant/20 mt-5 pt-5 flex justify-between items-center gap-4">
          <span className="font-display text-lg font-semibold">{t(lang, 'total')}</span>
          <span className="font-display text-xl font-semibold whitespace-nowrap" dir="ltr">{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 items-start mb-10 px-0 sm:px-4">
        {statuses.map((status, index) => (
          <div key={status.label} className="flex flex-col items-center gap-2 relative min-w-0">
            {index < 3 && <div className={`absolute top-4 start-[60%] w-full h-px ${index === 0 ? 'bg-primary' : 'bg-outline-variant/30'}`} />}
            <div className={`w-9 h-9 rounded-full flex items-center justify-center z-10 ${index === 0 ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
              <span className="material-symbols-outlined text-sm">{status.icon}</span>
            </div>
            <span className={`font-body text-[8px] sm:text-[10px] uppercase tracking-[0.08em] sm:tracking-widest whitespace-nowrap ${index === 0 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>{t(lang, status.label)}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
        <Link to="/account/orders" className="w-full sm:w-auto px-6 sm:px-8 py-4 bg-primary text-on-primary font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors">
          {t(lang, 'trackMyOrders')}
        </Link>
        <Link to="/collections" className="w-full sm:w-auto px-6 sm:px-8 py-4 border border-outline text-primary font-body text-xs font-bold uppercase tracking-widest hover:bg-surface-container-high transition-colors">
          {t(lang, 'continueShopping')}
        </Link>
      </div>
    </div>
  );
}
