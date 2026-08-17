import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { WishlistItem } from '../types';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { useToast } from './ToastContext';

interface WishlistContextType {
  wishlist: WishlistItem[];
  isLoading: boolean;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<boolean>;
  removeFromWishlist: (productId: number) => Promise<boolean>;
  moveToCart: (productId: number) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { success, error: showError } = useToast();

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }

    try {
      setIsLoading(true);
      const res = await api.get('/wishlist');
      if (res.data.success && res.data.data) {
        setWishlist(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load wishlist:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = (productId: number): boolean => {
    return wishlist.some((item) => item.product_id === productId);
  };

  const toggleWishlist = async (productId: number): Promise<boolean> => {
    if (!isAuthenticated) {
      showError('Please sign in to save items to your wishlist.', 'Sign In Required');
      return false;
    }

    const alreadyIn = isInWishlist(productId);

    try {
      if (alreadyIn) {
        const res = await api.delete(`/wishlist/${productId}`);
        if (res.data.success && res.data.data) {
          setWishlist(res.data.data);
          success('Item removed from wishlist', 'Wishlist Updated');
          return true;
        }
      } else {
        const res = await api.post('/wishlist', { productId });
        if (res.data.success && res.data.data) {
          setWishlist(res.data.data);
          success('Item saved to your wishlist', 'Added to Wishlist');
          return true;
        }
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to update wishlist', 'Error');
      return false;
    }
  };

  const removeFromWishlist = async (productId: number): Promise<boolean> => {
    if (!isAuthenticated) return false;

    try {
      const res = await api.delete(`/wishlist/${productId}`);
      if (res.data.success && res.data.data) {
        setWishlist(res.data.data);
        success('Item removed from wishlist', 'Wishlist');
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to remove from wishlist', 'Error');
      return false;
    }
  };

  const moveToCart = async (productId: number): Promise<boolean> => {
    try {
      const added = await addToCart(productId, 1);
      if (added) {
        await removeFromWishlist(productId);
        return true;
      }
      return false;
    } catch (err: any) {
      showError(err.message || 'Failed to move item to cart', 'Error');
      return false;
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isLoading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        moveToCart,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
