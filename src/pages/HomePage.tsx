import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productService } from '../services/storage';
import { Product } from '../types';
import ProductCard from '../features/products/components/ProductCard';
import { useLangStore } from '../store';
import { t } from '../utils/i18n';

export default function HomePage() {
  const navigate = useNavigate();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { lang } = useLangStore();

  useEffect(() => {
    setFeatured(productService.getAll().slice(0, 6));
  }, []);

  const scrollCarousel = (dir: 'next' | 'prev') => {
    const amount = 280;
    carouselRef.current?.scrollBy({ left: dir === 'next' ? amount : -amount, behavior: 'smooth' });
  };

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative h-screen min-h-[700px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url("/images/hero.png")` }} />
          <div className={`absolute inset-0 ${lang === 'ar' ? 'bg-gradient-to-l' : 'bg-gradient-to-r'} from-background via-background/5 to-transparent`} />
        </div>
        <div className="relative z-10 px-5 md:px-16 max-w-[1440px] mx-auto w-full">
          <div className="max-w-2xl">
            <span className="inline-block font-body text-xs font-bold uppercase tracking-[0.3em] text-secondary mb-6">
              {t(lang, 'excellenceInMotion')}
            </span>
            <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-none">
              {t(lang, 'theArtOf')} <br />
              <span className="text-primary text-6xl">{t(lang, 'precision')}</span>
            </h1>
            <p className="font-body text-base text-on-surface-variant mb-10 max-w-xs leading-relaxed">
              {t(lang, 'heroDesc')}
            </p>
            <div className="flex flex-wrap gap-5">
              <button onClick={() => navigate('/collections')}
                className="px-10 py-4 bg-primary text-on-primary font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-all duration-300 active:scale-95">
                {t(lang, 'exploreCollection')}
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* ── Collections Bento ── */}
      <section className="py-32 px-5 md:px-16 max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-14 gap-6">
          <div>
            <h2 className=" text-4xl font-semibold mb-4">{t(lang, 'curatedPillars')}</h2>
            <p className="font-body text-sm text-on-surface-variant max-w-md leading-relaxed">
              {t(lang, 'curatedPillarsDesc')}
            </p>
          </div>
          <Link to="/collections" className="font-body text-xs font-bold uppercase tracking-widest border-b border-primary pb-1 hover:opacity-60 transition-opacity">
            {t(lang, 'viewAllSeries')}
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-auto md:h-[600px]">
          <Link to="/collections?category=heritage" className="md:col-span-7 relative group overflow-hidden cursor-pointer block">
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: `url('/images/product-section-3.png')` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
            <div className="absolute bottom-10 left-10 text-on-primary">
              <h3 className=" text-3xl font-semibold mb-2">{t(lang, 'heritage')}</h3>
              <p className="font-body text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">{t(lang, 'timelessLineage')}</p>
            </div>
          </Link>
          <div className="md:col-span-5 grid grid-rows-2 gap-8">
            <Link to="/collections?category=sport" className="relative group overflow-hidden cursor-pointer block">
              <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url('/images/product-section-1.png')` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
              <div className="absolute bottom-7 left-7 text-on-primary">
                <h3 className=" text-2xl font-semibold mb-1">{t(lang, 'sport')}</h3>
                <p className="font-body text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">{t(lang, 'ruggedSophistication')}</p>
              </div>
            </Link>
            <Link to="/collections?category=complications" className="relative group overflow-hidden cursor-pointer block">
              <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url('/images/product-section-2.png')` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
              <div className="absolute bottom-7 left-7 text-on-primary">
                <h3 className=" text-2xl font-semibold mb-1">{t(lang, 'complications')}</h3>
                <p className="font-body text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">{t(lang, 'mathematicalPoetry')}</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Author */}
      <section className="bg-surface-container-low py-32 px-8">
        <div className="max-w-[1400px] mx-auto grid lg:grid-cols-2 gap-24 items-center">

          <div className="relative">
            <img
              src={"/images/build.png"}
              className="w-full max-w-[550px]"
            />

            <img
              src={"/images/design.png"}
              className="
                absolute
                w-[220px]
                right-[-40px]
                bottom-[-20px]
                shadow-2xl
                border-4 border-bg-[#f5f4f3]
              "
            />
          </div>

          <div>
            <span className="text-[#9f7c44] tracking-[4px] text-sm">
              
              {t(lang, 'Watchmaker')}
            </span>

            <h2 className="text-5xl mt-4 mb-8">
              {t(lang , "WatchmakerH1")}
            </h2>
            <p className="text-gray-500 leading-8 mb-6">
              {t(lang, 'WatchmakerDes')}
              <br />
              {t(lang, 'WatchmakerDes2')}
            </p>

            <button className="font-semibold">
                <Link to="/brands" className="font-body text-xs font-bold capitalize tracking-widest       pb-1">
                {t(lang, 'Discover')}
              </Link>
            </button>
          </div>

        </div>
      </section>

      {/* ── Latest Arrivals Carousel (smaller cards) ── */}
      {/* <section className="bg-surface-container-low py-24 overflow-hidden">
        <div className="px-5 md:px-16 max-w-[1440px] mx-auto mb-10">
          <div className="flex justify-between items-center">
            <h2 className=" text-3xl font-semibold">{t(lang, 'latestArrivals')}</h2>
            <div className="flex gap-3">
              <button onClick={() => scrollCarousel('prev')}
                className="w-9 h-9 border border-outline flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all">
                <span className="material-symbols-outlined text-sm" style={{ direction: 'ltr' }}>chevron_left</span>
              </button>
              <button onClick={() => scrollCarousel('next')}
                className="w-9 h-9 border border-outline flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all">
                <span className="material-symbols-outlined text-sm" style={{ direction: 'ltr' }}>chevron_right</span>
              </button>
            </div>
          </div>
        </div>
        <div ref={carouselRef} className="flex justify-center gap-5 px-5 md:px-16 overflow-x-auto hide-scrollbar snap-x snap-mandatory pb-4">
          {featured.slice(0, 3).map(product => (
            <div key={product.id} className="min-w-[220px] max-w-[240px] snap-start flex-shrink-0">
              <ProductCard product={product} compact />
            </div>
          ))}
          {featured.length === 0 && (
            <p className="text-on-surface-variant font-body text-sm py-8">{t(lang, 'noProductsYet')}</p>
          )}
        </div>
      </section> */}

      {/* ── Quote ── */}
      <section className="py-32 px-5 text-center max-w-4xl mx-auto">
        <span className="material-symbols-outlined text-secondary text-5xl mb-8 block" style={{ fontVariationSettings: "'FILL' 1" }}>format_quote</span>
        <blockquote className="font-display text-3xl md:text-5xl font-semibold italic leading-tight mb-10 text-on-surface">
          {t(lang, 'quote')}
        </blockquote>
        <cite className="font-body text-xs font-bold uppercase tracking-[0.4em] text-on-surface-variant">{t(lang, 'quoteCite')}</cite>
      </section>

      {/* ── Newsletter ── */}
      <section className="py-32 border-t border-outline-variant/10">
        <div className="px-5 md:px-16 max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
          <div>
            <h2 className=" text-3xl font-semibold mb-4">{t(lang, 'joinInnerCircle')}</h2>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">{t(lang, 'joinDesc')}</p>
          </div>
          {subscribed ? (
            <div className="flex items-center gap-3 text-secondary">
              <span className="material-symbols-outlined">check_circle</span>
              <span className="font-body text-sm font-semibold">{t(lang, 'thankYouSubscribed')}</span>
            </div>
          ) : (
            <form className="flex border-b border-primary py-2 group" onSubmit={e => { e.preventDefault(); setSubscribed(true); }}>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder={t(lang, 'yourEmail')} required
                className="bg-transparent border-none focus:ring-0 w-full font-body text-sm placeholder:text-outline-variant/60 outline-none" />
              <button type="submit" className="font-body text-xs font-bold uppercase tracking-widest px-4 group-hover:translate-x-2 transition-transform duration-300">
                {t(lang, 'subscribe')}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
