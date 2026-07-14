import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCartStore, useAuthStore, useLangStore } from '../../store';
import { t } from '../../utils/i18n';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSwitchingLanguage, setIsSwitchingLanguage] = useState(false);
  const { count } = useCartStore();
  const { user, logout } = useAuthStore();
  const { lang, toggleLang } = useLangStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navLinks = [
    { label: t(lang, 'collections'), to: '/collections' },
    { label: t(lang, 'brands'), to: '/brands' },
    { label: t(lang, 'preOwned'), to: '/collections?category=preowned' },
  ];

  const isActive = (to: string) => location.pathname === to.split('?')[0];
  const handleLanguageToggle = () => {
    if (isSwitchingLanguage) return;
    setIsSwitchingLanguage(true);
    document.body.classList.add('language-switching');
    window.setTimeout(toggleLang, 180);
    window.setTimeout(() => {
      document.body.classList.remove('language-switching');
      setIsSwitchingLanguage(false);
    }, 540);
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 bg-surface/90 glass border-b border-outline-variant/20 ${scrolled ? 'py-2 shadow-sm' : 'py-4'}`}>
      <div className="flex justify-between items-center px-5 md:px-16 w-full max-w-[1440px] mx-auto">

        {/* Brand + Links */}
        <div className="flex items-center gap-10">
          <Link to="/" className="font-display text-xl font-bold tracking-[0.2em] text-primary uppercase">
            HOROLOGY
          </Link>
          <div className="hidden md:flex items-center gap-7">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`font-body text-[13px] font-semibold uppercase tracking-widest transition-colors ${
                  isActive(link.to)
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Actions — NO search */}
        <div className="flex items-center gap-5">

          {/* Language toggle — watch icon style */}
          <button
            onClick={handleLanguageToggle}
            disabled={isSwitchingLanguage}
            title={lang === 'en' ? 'Switch to Arabic' : 'التحويل للإنجليزية'}
            className="relative w-9 h-9 flex items-center justify-center hover:opacity-70 transition-all duration-300 group"
            aria-label="Toggle language"
          >
            {/* Watch-shaped SVG icon */}
            <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
              {/* Watch strap top */}
              <rect x="13" y="1" width="10" height="6" rx="2" fill="currentColor" className="text-on-surface-variant group-hover:text-primary transition-colors"/>
              {/* Watch strap bottom */}
              <rect x="13" y="29" width="10" height="6" rx="2" fill="currentColor" className="text-on-surface-variant group-hover:text-primary transition-colors"/>
              {/* Watch case */}
              <circle cx="18" cy="18" r="11" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-on-surface-variant group-hover:text-primary transition-colors"/>
              {/* Clock face - hour hand */}
              <line x1="18" y1="18" x2="18" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-on-surface-variant group-hover:text-primary transition-colors"/>
              {/* Clock face - minute hand */}
              <line x1="18" y1="18" x2="22" y2="20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-on-surface-variant group-hover:text-primary transition-colors"/>
              {/* Center dot */}
              <circle cx="18" cy="18" r="1.2" fill="currentColor" className="text-secondary"/>
              {/* Language letters */}
              <text x="18" y="25.5" textAnchor="middle" fontSize="4.5" fontWeight="700" fontFamily="Inter,sans-serif"
                fill="currentColor" className="text-secondary">
                {lang === 'en' ? 'ع' : 'EN'}
              </text>
            </svg>
          </button>

          {/* Cart */}
          <button onClick={() => navigate('/cart')} className="material-symbols-outlined text-primary hover:opacity-60 transition-opacity relative">
            shopping_bag
            {count() > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-secondary text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {count()}
              </span>
            )}
          </button>

          {/* User */}
          {user ? (
            <div className="relative group">
              <button className="material-symbols-outlined text-primary hover:opacity-60 transition-opacity">person</button>
              <div className={`absolute top-full mt-2 w-48 bg-surface border border-outline-variant/30 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all ${lang === 'ar' ? 'left-0' : 'right-0'}`}>
                <Link to="/account/orders" className="block px-4 py-3 text-sm text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors">
                  {t(lang, 'myOrders')}
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="block px-4 py-3 text-sm text-secondary font-semibold hover:bg-surface-container-low transition-colors">
                    {t(lang, 'adminPanel')}
                  </Link>
                )}
                <button onClick={() => { logout(); navigate('/'); }} className="block w-full text-left px-4 py-3 text-sm text-error hover:bg-surface-container-low transition-colors">
                  {t(lang, 'signOut')}
                </button>
              </div>
            </div>
          ) : (
            <Link to="/account/login" className="material-symbols-outlined text-primary hover:opacity-60 transition-opacity">person</Link>
          )}

          {/* Mobile menu toggle */}
          <button className="md:hidden material-symbols-outlined text-primary" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? 'close' : 'menu'}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-surface border-t border-outline-variant/20 px-5 py-4 space-y-3">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              className="block font-body text-sm uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors py-2">
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
