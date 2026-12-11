import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, plantImage } from '../utils/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopzoneUser') || 'null');
    } catch {
      return null;
    }
  });
  const [cart, setCart] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('shopCart') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [toastMsg, setToastMsg] = useState('');

  const toast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  };

  const refreshProducts = async () => {
    setLoadingProducts(true);
    try {
      const [prods, cats] = await Promise.all([api('/products'), api('/categories')]);
      setProducts(Array.isArray(prods) ? prods : []);
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('shopCart', JSON.stringify(cart));
  }, [cart]);

  const setSession = (data) => {
    localStorage.setItem('shopzoneToken', data.token);
    localStorage.setItem('shopzoneUser', JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('shopzoneToken');
    localStorage.removeItem('shopzoneUser');
    setUser(null);
  };

  const addToCart = (product) => {
    const id = Number(product.product_id ?? product.id);
    setCart((prev) => {
      const existing = prev.find((i) => Number(i.id) === id);
      if (existing) {
        if (existing.quantity >= Number(product.stock ?? existing.stock ?? 99)) {
          toast('Maximum available stock reached.');
          return prev;
        }
        toast(`${product.product_name} quantity updated`);
        return prev.map((i) => (Number(i.id) === id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      toast(`${product.product_name} added to your basket`);
      return [
        ...prev,
        {
          id,
          name: product.product_name,
          botanical: product.botanical_name || '',
          category: product.category_name || 'Living Plant',
          price: Number(product.price),
          image: plantImage(product),
          quantity: 1,
          stock: Number(product.stock ?? 99)
        }
      ];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (Number(item.id) !== Number(id)) return item;
          const next = item.quantity + delta;
          if (next > Number(item.stock || 99)) {
            toast('Maximum available stock reached.');
            return item;
          }
          return { ...item, quantity: next };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((i) => Number(i.id) !== Number(id)));
  };

  const clearCart = () => setCart([]);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        loadingProducts,
        refreshProducts,
        user,
        setSession,
        logout,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toast
      }}
    >
      {children}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: 'var(--forest-deep)',
            color: 'var(--paper)',
            padding: '12px 20px',
            borderRadius: 999,
            boxShadow: 'var(--shadow)',
            zIndex: 999,
            fontWeight: 500
          }}
        >
          {toastMsg}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
