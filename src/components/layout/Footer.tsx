import { Link } from 'react-router-dom';
import { t } from '../../utils/i18n';
import { useLangStore } from '../../store';

export default function Footer() {
  const { lang } = useLangStore();
  return (
    <footer className="w-full pt-24 pb-8 bg-surface-container-low border-t border-outline-variant/10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 px-5 md:px-16 max-w-[1440px] mx-auto">
        <div className="md:col-span-4">
          <Link to="/" className="font-display text-2xl font-bold tracking-[0.2em] text-primary uppercase block mb-5">
            HOROLOGY
          </Link>
          <p className="font-body text-sm text-on-surface-variant max-w-xs leading-relaxed">
            {t(lang, 'footerText')}
          </p>
        </div>
        <div className="md:col-span-2">
          <h5 className="font-body text-xs font-bold uppercase tracking-widest mb-5 text-primary">{t(lang, 'explore')}</h5>
          <ul className="space-y-3">
            { ['collections', 'newArrivals', 'brands', 'bespoke'].map(item => (
              <li key={item}>
                <Link to="/collections" className="font-body text-sm text-on-surface-variant hover:text-secondary hover:translate-x-1 transition-all inline-block">
                  {t(lang, item)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h5 className="font-body text-xs font-bold uppercase tracking-widest mb-5 text-primary">
                        {t(lang, 'service')}</h5>
          <ul className="space-y-3">
            {['authentication', 'repairCare', 'shipping', 'warrantyFooter'].map(item => (
              <li key={item}>
                <Link to="/" className="font-body text-sm text-on-surface-variant hover:text-secondary transition-colors">
                  {t(lang, item)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <h5 className="font-body text-xs font-bold uppercase tracking-widest mb-5 text-primary">{t(lang, 'contact')}</h5>
          <div className="flex gap-5 mb-6">
            {['share', 'mail', 'call'].map(icon => (
              <a key={icon} href="#" className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors">
                {icon}
              </a>
            ))}
          </div>

        </div>
      </div>
      <div className="mt-16 px-5 md:px-16 max-w-[1440px] mx-auto pt-6 border-t border-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-4">
        <span className="font-body text-xs text-on-surface-variant opacity-60">
          {t(lang, 'copyright')}
        </span>
        <div className="flex gap-6">
          {['privacy', 'terms', 'cookies'].map(item => (
            <a key={item} href="#" className="font-body text-xs uppercase tracking-widest text-on-surface-variant hover:text-secondary">
              {t(lang, item)} 
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
