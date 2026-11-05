import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { keranjangService } from '../services/KeranjangService';
import { useAuth } from './AuthContext';
import { getRole } from '@/lib/rbac';

interface CartContextType {
  cartCount: number;
  fetchCartCount: () => Promise<void>;
  addToCart: (produkId: number, quantiti: number) => Promise<void>;
  removeFromCart: (id: number) => Promise<void>;
  updateCartQty: (id: number, quantiti: number) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const isCustomer = getRole(user) === 'customer';
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = useCallback(async () => {
    if (!isCustomer) {
      setCartCount(0);
      return;
    }
    try {
      const items = await keranjangService.index();
      setCartCount(items.reduce((sum: number, item: { quantiti: number }) => sum + item.quantiti, 0));
    } catch (error) {
      console.error('Error fetching cart count:', error);
    }
  }, [isCustomer]);

  const addToCart = async (produkId: number, quantiti: number) => {
    await keranjangService.add({ produkId, quantiti });
    await fetchCartCount();
  };

  const removeFromCart = async (id: number) => {
    await keranjangService.delete(id);
    await fetchCartCount();
  };

  const updateCartQty = async (id: number, quantiti: number) => {
    await keranjangService.update(id, { quantiti });
    await fetchCartCount();
  };

  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount]);

  return (
    <CartContext.Provider value={{ cartCount, fetchCartCount, addToCart, removeFromCart, updateCartQty }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
