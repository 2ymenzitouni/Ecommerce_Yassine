import { useEffect, useState } from 'react';
import {
  INITIAL_CART_ITEMS,
  INITIAL_HERO_SETTINGS,
  INITIAL_PRODUCTS,
} from '../data/initialData';
import { StoreContext } from './useStore';

const STORAGE_KEYS = {
  products: 'carthage_loom_products_v1',
  cart: 'carthage_loom_cart_v1',
  hero: 'carthage_loom_hero_v1',
  orders: 'carthage_loom_orders_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState(() =>
    loadFromStorage(STORAGE_KEYS.cart, INITIAL_CART_ITEMS)
  );
  const [heroSettings, setHeroSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.hero, INITIAL_HERO_SETTINGS)
  );
  const [orders, setOrders] = useState(() =>
    loadFromStorage(STORAGE_KEYS.orders, [])
  );

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.hero, heroSettings);
  }, [heroSettings]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const addToCart = (product, options = {}) => {
    const color = options.color || product.colors?.[0]?.name || 'قياسي';
    const size = options.size || product.sizes?.[0] || 'مقاس موحد';
    const key = `${product.id}-${color}-${size}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          color,
          size,
          qty: 1,
        },
      ];
    });
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, qty: Math.max(1, item.qty + delta) }
          : item
      )
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
  };

  const addProduct = (productData) => {
    const newProduct = {
      ...productData,
      id: String(Date.now()),
      rating: 4.8,
      reviewCount: 1,
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id, updates) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
  };

  const updateHeroSettings = (updates) => {
    setHeroSettings((prev) => ({ ...prev, ...updates }));
  };

  const submitOrder = (orderDetails) => {
    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      ...orderDetails,
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        cartCount,
        heroSettings,
        orders,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        addProduct,
        updateProduct,
        deleteProduct,
        updateHeroSettings,
        submitOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
