import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore, useLangStore } from '../store';
import { orderService, userService } from '../services/storage';
import { Order } from '../types';
import { formatPrice, formatDate } from '../utils';
import { t } from '../utils/i18n';

type AccountTab = 'orders' | 'wishlist' | 'settings';

const STATUS_COLORS: Record<Order['status'], string> = {
  pending: 'text-secondary bg-secondary-container',
  confirmed: 'text-green-700 bg-green-100',
  shipped: 'text-blue-700 bg-blue-100',
  delivered: 'text-primary bg-surface-container-high',
};

export default function AccountOrdersPage() {
  const { user, logout, setUser } = useAuthStore();
  const { lang } = useLangStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/account/login'); return; }
    setOrders(orderService.getAll().filter(o => o.customerEmail === user.email).reverse());
    setProfile({ name: user.name, phone: user.phone ?? '' });
  }, [user, navigate]);

  if (!user) return null;

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    const updated = { ...user, name: profile.name.trim() || user.name, phone: profile.phone.trim() };
    userService.save(updated);
    userService.setCurrent(updated);
    setUser(updated);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const tabs: { id: AccountTab; icon: string; label: string }[] = [
    { id: 'orders', icon: 'receipt_long', label: t(lang, 'myOrdersTitle') },
    { id: 'wishlist', icon: 'favorite', label: t(lang, 'wishlist') },
    { id: 'settings', icon: 'settings', label: t(lang, 'settings') },
  ];

  return (
    <div className="pt-36 pb-32 px-5 md:px-16 max-w-[1440px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <aside className="md:col-span-3">
          <div className="bg-surface-container-low p-6 sticky top-36">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center"><span className="material-symbols-outlined text-on-primary">person</span></div>
              <div className="min-w-0"><p className="font-body font-semibold text-sm truncate">{user.name}</p><p className="font-body text-xs text-on-surface-variant truncate" dir="ltr">{user.email}</p></div>
            </div>
            <nav className="space-y-1">
              {tabs.map(item => <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 px-4 py-3 font-body text-sm transition-colors text-start ${activeTab === item.id ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'}`}><span className="material-symbols-outlined text-[18px]">{item.icon}</span>{item.label}</button>)}
              {user.role === 'admin' && <Link to="/admin" className="w-full flex items-center gap-3 px-4 py-3 font-body text-sm text-secondary hover:bg-surface-container-high transition-colors"><span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>{t(lang, 'adminPanel')}</Link>}
              <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-3 px-4 py-3 font-body text-sm text-error hover:bg-surface-container-high transition-colors"><span className="material-symbols-outlined text-[18px]">logout</span>{t(lang, 'signOut')}</button>
            </nav>
          </div>
        </aside>

        <div className="md:col-span-9">
          {activeTab === 'orders' && <>
            <h1 className="font-display text-3xl font-semibold mb-10">{t(lang, 'myOrdersTitle')}</h1>
            {orders.length === 0 ? <div className="text-center py-24 bg-surface-container-low"><span className="material-symbols-outlined text-5xl text-outline-variant block mb-4">receipt_long</span><p className="font-body text-on-surface-variant mb-6">{t(lang, 'noOrdersYet')}</p><Link to="/collections" className="inline-block bg-primary text-on-primary px-8 py-3 font-body text-xs font-bold uppercase tracking-widest">{t(lang, 'shopNow')}</Link></div> : <div className="space-y-5">{orders.map(order => <div key={order.id} className="border border-outline-variant/20 bg-surface-container-low overflow-hidden"><button className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 hover:bg-surface-container transition-colors text-start" onClick={() => setExpanded(expanded === order.id ? null : order.id)}><div className="flex flex-col sm:flex-row sm:items-center gap-4"><span className={`inline-flex items-center px-3 py-1 font-body text-[10px] font-bold uppercase tracking-widest ${STATUS_COLORS[order.status]}`}>{t(lang, order.status)}</span><div><p className="font-body text-xs font-bold text-primary" dir="ltr">#{order.id.slice(0, 8).toUpperCase()}</p><p className="font-body text-xs text-on-surface-variant">{formatDate(order.createdAt)}</p></div></div><div className="flex items-center gap-6"><span className="font-display text-lg font-semibold" dir="ltr">{formatPrice(order.total)}</span><span className={`material-symbols-outlined text-on-surface-variant transition-transform ${expanded === order.id ? 'rotate-180' : ''}`}>expand_more</span></div></button>{expanded === order.id && <div className="border-t border-outline-variant/20 p-6 space-y-4">{order.items.map(({ product, quantity }) => <div key={product.id} className="flex gap-4 items-center"><div className="w-16 h-16 bg-surface overflow-hidden flex-shrink-0"><img src={product.images[0]} alt={lang === 'ar' ? product.nameAr : product.name} className="w-full h-full object-cover" /></div><div className="flex-grow"><p className="font-body text-sm font-semibold">{lang === 'ar' && product.nameAr ? product.nameAr : product.name}</p><p className="font-body text-xs text-on-surface-variant">{product.brand} · ×{quantity}</p></div><span className="font-body text-sm font-bold" dir="ltr">{formatPrice(product.price * quantity)}</span></div>)}<div className="pt-4 border-t border-outline-variant/10"><span className="font-body text-xs text-on-surface-variant">{order.address}</span></div></div>}</div>)}</div>}
          </>}

          {activeTab === 'wishlist' && <div className="text-center py-24 bg-surface-container-low"><span className="material-symbols-outlined text-5xl text-outline-variant block mb-4">favorite</span><h1 className="font-display text-3xl font-semibold mb-3">{t(lang, 'wishlist')}</h1><p className="font-body text-on-surface-variant mb-2">{t(lang, 'wishlistEmpty')}</p><p className="font-body text-sm text-on-surface-variant mb-7">{t(lang, 'wishlistEmptyDesc')}</p><Link to="/collections" className="inline-block bg-primary text-on-primary px-8 py-3 font-body text-xs font-bold uppercase tracking-widest">{t(lang, 'exploreCollection')}</Link></div>}

          {activeTab === 'settings' && <div className="max-w-xl"><h1 className="font-display text-3xl font-semibold mb-3">{t(lang, 'accountSettings')}</h1><p className="font-body text-sm text-on-surface-variant mb-9">{t(lang, 'settingsDesc')}</p><form onSubmit={saveProfile} className="bg-surface-container-low p-6 md:p-8 space-y-6"><div><label className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2">{t(lang, 'accountName')}</label><input value={profile.name} onChange={event => setProfile(current => ({ ...current, name: event.target.value }))} className="w-full bg-transparent border-b border-outline-variant py-3 font-body text-sm outline-none focus:border-primary" required /></div><div><label className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2">{t(lang, 'emailAddress')}</label><input value={user.email} disabled dir="ltr" className="w-full bg-transparent border-b border-outline-variant py-3 font-body text-sm opacity-60" /></div><div><label className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2">{t(lang, 'phoneNumber')}</label><input value={profile.phone} onChange={event => setProfile(current => ({ ...current, phone: event.target.value }))} className="w-full bg-transparent border-b border-outline-variant py-3 font-body text-sm outline-none focus:border-primary" /></div>{saved && <p className="font-body text-sm text-green-700">{t(lang, 'saved')}</p>}<button className="w-full bg-primary text-on-primary py-4 font-body text-xs font-bold uppercase tracking-widest">{t(lang, 'saveChanges')}</button></form></div>}
        </div>
      </div>
    </div>
  );
}
