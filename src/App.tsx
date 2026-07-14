import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import CollectionsPage from './pages/CollectionsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import ConfirmationPage from './pages/ConfirmationPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import AccountOrdersPage from './pages/AccountOrdersPage';
import AdminPage from './pages/AdminPage';
import BrandsPage from './pages/BrandsPage';
import { productService } from './services/storage';
import { seedProducts } from './services/seedData';
import { useLangStore } from './store';

function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function WatchLoader() {
  return (
    <div className="app-loader" role="status" aria-label="Loading">
      <div className="loader-watch" aria-hidden="true">
        <span className="loader-strap loader-strap-top" />
        <span className="loader-face"><i /><b /></span>
        <span className="loader-strap loader-strap-bottom" />
      </div>
      <span className="font-body text-xs uppercase tracking-[0.3em] text-on-surface-variant">Horology</span>
    </div>
  );
}

export default function App() {
  const { lang } = useLangStore();
  const [isLoading, setIsLoading] = useState(true);

  // Sync <html> dir/lang on mount and whenever lang changes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir  = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    productService.seed(seedProducts);
  }, []);

  useEffect(() => {
    const finishLoading = () => window.setTimeout(() => setIsLoading(false), 550);
    if (document.readyState === 'complete') finishLoading();
    else window.addEventListener('load', finishLoading, { once: true });
    return () => window.removeEventListener('load', finishLoading);
  }, []);

  return (
    <>
      {isLoading && <WatchLoader />}
      <BrowserRouter>
      <Routes>
        <Route path="/"                    element={<StoreLayout><HomePage /></StoreLayout>} />
        <Route path="/collections"         element={<StoreLayout><CollectionsPage /></StoreLayout>} />
        <Route path="/collections/:id"     element={<StoreLayout><ProductDetailPage /></StoreLayout>} />
        <Route path="/brands"              element={<StoreLayout><BrandsPage /></StoreLayout>} />
        <Route path="/cart"                element={<StoreLayout><CartPage /></StoreLayout>} />
        <Route path="/checkout"            element={<StoreLayout><CheckoutPage /></StoreLayout>} />
        <Route path="/checkout/confirmation" element={<StoreLayout><ConfirmationPage /></StoreLayout>} />
        <Route path="/account/orders"      element={<StoreLayout><AccountOrdersPage /></StoreLayout>} />
        <Route path="/account/login"       element={<LoginPage />} />
        <Route path="/account/register"    element={<RegisterPage />} />
        <Route path="/admin"               element={<AdminPage />} />
        <Route path="/admin/*"             element={<AdminPage />} />
        <Route path="*"                    element={<Navigate to="/" replace />} />
      </Routes>
      </BrowserRouter>
    </>
  );
}
