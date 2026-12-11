import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Footer from './components/Footer';
import Header from './components/Header';
import { StoreProvider } from './context/StoreContext';
import CartPage from './pages/CartPage';
import DashboardPage from './pages/DashboardPage';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductFormPage from './pages/ProductFormPage';
import { useStore } from './context/useStore';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const { databaseError, isLoading } = useStore();
  const isProductForm =
    pathname === '/yassine-123/dashboard/add' ||
    pathname.startsWith('/yassine-123/dashboard/edit/');

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <ScrollToTop />
      <Header variant={isProductForm ? 'contextual' : 'default'} />
      {databaseError && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container px-gutter-md py-2 text-center font-body text-body-sm"
        >
          {databaseError}
        </div>
      )}
      {isLoading && (
        <div
          role="status"
          className="bg-surface-container-low text-on-surface-variant px-gutter-md py-2 text-center font-body text-body-sm"
        >
          جاري تحميل بيانات المتجر...
        </div>
      )}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="yassine-123/dashboard" element={<DashboardPage />} />
        <Route path="yassine-123/dashboard/add" element={<ProductFormPage />} />
        <Route path="yassine-123/dashboard/edit/:id" element={<ProductFormPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      {!isProductForm && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppShell />
      </BrowserRouter>
    </StoreProvider>
  );
}
