import { useEffect, useState } from 'react';
import {
  INITIAL_CART_ITEMS,
  INITIAL_HERO_SETTINGS,
  INITIAL_PRODUCTS,
} from '../data/initialData';
import { deleteStoredImages } from '../lib/imageStorage';
import {
  getSupabaseError,
  isSupabaseConfigured,
  requireSupabase,
} from '../lib/supabase';
import { StoreContext } from './useStore';

const CART_STORAGE_KEY = 'carthage_loom_cart_v1';

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : INITIAL_CART_ITEMS;
  } catch {
    return INITIAL_CART_ITEMS;
  }
}

function fromProductRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    originalPrice: row.original_price === null ? null : Number(row.original_price),
    discount: Number(row.discount || 0),
    rating: Number(row.rating || 0),
    reviewCount: Number(row.review_count || 0),
    stock: Number(row.stock || 0),
    image: row.image || '',
    subImages: row.sub_images || [],
    description: row.description || '',
    colors: row.colors || [],
    sizes: row.sizes || [],
  };
}

function toProductRow(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    original_price: product.originalPrice,
    discount: product.discount,
    rating: product.rating,
    review_count: product.reviewCount,
    stock: product.stock,
    image: product.image,
    sub_images: product.subImages,
    description: product.description,
    colors: product.colors,
    sizes: product.sizes,
  };
}

function fromHeroRow(row) {
  return {
    visible: row.visible,
    badge: row.badge || INITIAL_HERO_SETTINGS.badge,
    title: row.title || INITIAL_HERO_SETTINGS.title,
    subtitle: row.subtitle || INITIAL_HERO_SETTINGS.subtitle,
    image: row.image || INITIAL_HERO_SETTINGS.image,
  };
}

function getImageUrls(product) {
  return [product.image, ...(product.subImages || []), ...(product.colors || []).map((color) => color.image)];
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : getSupabaseError(error);
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    isSupabaseConfigured ? [] : INITIAL_PRODUCTS
  );
  const [cart, setCart] = useState(loadCart);
  const [heroSettings, setHeroSettings] = useState(INITIAL_HERO_SETTINGS);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [databaseError, setDatabaseError] = useState(() =>
    isSupabaseConfigured
      ? ''
      : 'Supabase is not configured. Add its URL and anon key to .env.local; demo data is shown.'
  );

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    const client = requireSupabase();

    Promise.allSettled([
      client.from('products').select('*').order('created_at', { ascending: true }),
      client.from('hero_settings').select('*').eq('id', 1).maybeSingle(),
    ])
      .then((results) => {
        if (!active) return;

        const errors = [];
        const [productsResult, heroResult] = results;

        if (productsResult.status === 'fulfilled' && !productsResult.value.error) {
          setProducts((productsResult.value.data || []).map(fromProductRow));
        } else {
          errors.push(
            productsResult.status === 'rejected'
              ? getErrorMessage(productsResult.reason)
              : getSupabaseError(productsResult.value.error)
          );
        }

        if (heroResult.status === 'fulfilled' && !heroResult.value.error) {
          if (heroResult.value.data) {
            setHeroSettings(fromHeroRow(heroResult.value.data));
          }
        } else {
          errors.push(
            heroResult.status === 'rejected'
              ? getErrorMessage(heroResult.reason)
              : getSupabaseError(heroResult.value.error)
          );
        }

        setDatabaseError(errors.length ? errors.join(' | ') : '');
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error('Unable to persist the cart in local storage:', error);
    }
  }, [cart]);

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

  const addProduct = async (productData) => {
    const client = requireSupabase();
    const product = {
      ...productData,
      id: productData.id || crypto.randomUUID(),
      rating: productData.rating ?? 4.8,
      reviewCount: productData.reviewCount ?? 1,
    };
    const { data, error } = await client
      .from('products')
      .insert(toProductRow(product))
      .select('*')
      .single();

    if (error) throw new Error(getSupabaseError(error));

    const savedProduct = fromProductRow(data);
    setProducts((prev) => [savedProduct, ...prev]);
    setDatabaseError('');
    return savedProduct;
  };

  const updateProduct = async (id, updates) => {
    const client = requireSupabase();
    const previousProduct = products.find((item) => item.id === id);
    const { data, error } = await client
      .from('products')
      .update(toProductRow({ ...previousProduct, ...updates, id }))
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(getSupabaseError(error));

    const savedProduct = fromProductRow(data);
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? savedProduct : item))
    );
    setDatabaseError('');

    const replacedImages = previousProduct
      ? getImageUrls(previousProduct).filter(
          (url) => !getImageUrls(savedProduct).includes(url)
        )
      : [];
    try {
      await deleteStoredImages(replacedImages);
    } catch (cleanupError) {
      setDatabaseError(
        `Product saved, but old image cleanup failed: ${getErrorMessage(cleanupError)}`
      );
    }

    return savedProduct;
  };

  const deleteProduct = async (id) => {
    const client = requireSupabase();
    const product = products.find((item) => item.id === id);
    const { error } = await client.from('products').delete().eq('id', id);

    if (error) throw new Error(getSupabaseError(error));

    setProducts((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
    setDatabaseError('');

    if (product) {
      try {
        await deleteStoredImages(getImageUrls(product));
      } catch (cleanupError) {
        setDatabaseError(
          `Product deleted, but image cleanup failed: ${getErrorMessage(cleanupError)}`
        );
      }
    }
  };

  const updateHeroSettings = async (updates) => {
    const client = requireSupabase();
    const previousImage = heroSettings.image;
    const nextSettings = { ...heroSettings, ...updates };
    const { data, error } = await client
      .from('hero_settings')
      .upsert({ id: 1, ...nextSettings }, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) throw new Error(getSupabaseError(error));

    setHeroSettings(fromHeroRow(data));
    setDatabaseError('');

    if (previousImage !== data.image) {
      try {
        await deleteStoredImages([previousImage]);
      } catch (cleanupError) {
        setDatabaseError(
          `Hero settings saved, but old image cleanup failed: ${getErrorMessage(cleanupError)}`
        );
      }
    }
  };

  const submitOrder = async (orderDetails) => {
    const client = requireSupabase();
    const id = `ORD-${crypto.randomUUID()}`;
    const order = {
      id,
      createdAt: new Date().toISOString(),
      ...orderDetails,
    };
    const { error } = await client.rpc('place_customer_order', {
      p_order_id: id,
      p_customer_name: order.customerName,
      p_customer_phone: order.customerPhone,
      p_customer_address: order.customerAddress,
      p_total: order.total,
      p_items: order.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        color: item.color,
        size: item.size,
        qty: item.qty,
      })),
    });

    if (error) throw new Error(getSupabaseError(error));

    setOrders((prev) => [order, ...prev]);
    return order;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        cartCount,
        heroSettings,
        orders,
        isLoading,
        databaseError,
        setDatabaseError,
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
