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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isProductForm =
    pathname === '/yassine-123/dashboard/add' ||
    pathname.startsWith('/yassine-123/dashboard/edit/');

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <ScrollToTop />
      <Header variant={isProductForm ? 'contextual' : 'default'} />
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
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </StoreProvider>
  );
}
