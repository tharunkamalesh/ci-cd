import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { Cart, CartItem } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface CartContextType {
  cart: Cart;
  isLoading: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (productId: number, quantity?: number) => Promise<boolean>;
  updateQuantity: (cartItemId: number, quantity: number) => Promise<boolean>;
  removeFromCart: (cartItemId: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  refreshCart: () => Promise<void>;
}

const emptyCart: Cart = {
  cartId: 0,
  items: [],
  totalItems: 0,
  subtotal: 0,
  shippingCost: 0,
  total: 0,
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const { isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(emptyCart);
      return;
    }

    try {
      setIsLoading(true);
      const res = await api.get('/cart');
      if (res.data.success && res.data.data) {
        setCart(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load cart:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId: number, quantity = 1): Promise<boolean> => {
    if (!isAuthenticated) {
      showError('Please sign in to add items to your cart and checkout.', 'Sign In Required');
      return false;
    }

    try {
      const res = await api.post('/cart/items', { productId, quantity });
      if (res.data.success && res.data.data) {
        setCart(res.data.data);
        success('Item added to your shopping cart', 'Added to Cart');
        setIsCartOpen(true);
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to add item to cart', 'Cart Error');
      return false;
    }
  };

  const updateQuantity = async (cartItemId: number, quantity: number): Promise<boolean> => {
    if (!isAuthenticated) return false;

    try {
      const res = await api.put(`/cart/items/${cartItemId}`, { quantity });
      if (res.data.success && res.data.data) {
        setCart(res.data.data);
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to update quantity', 'Cart Error');
      return false;
    }
  };

  const removeFromCart = async (cartItemId: number): Promise<boolean> => {
    if (!isAuthenticated) return false;

    try {
      const res = await api.delete(`/cart/items/${cartItemId}`);
      if (res.data.success && res.data.data) {
        setCart(res.data.data);
        success('Item removed from cart', 'Cart Updated');
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to remove item', 'Cart Error');
      return false;
    }
  };

  const clearCart = async (): Promise<boolean> => {
    if (!isAuthenticated) return false;

    try {
      const res = await api.delete('/cart');
      if (res.data.success && res.data.data) {
        setCart(res.data.data);
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to clear cart', 'Cart Error');
      return false;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
