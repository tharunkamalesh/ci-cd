import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { RatingStars } from '../../components/common/RatingStars';

export const WishlistPage: React.FC = () => {
  const { wishlist, removeFromWishlist, moveToCart } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={<Heart className="w-10 h-10 text-rose-500" />}
          title="Your Wishlist is Empty"
          description="Save your favorite audio, wearables, and gadgets here for quick access later."
          actionText="Discover Products"
          actionHref="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex items-center justify-between pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Saved Wishlist
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {wishlist.length} {wishlist.length === 1 ? 'product' : 'products'} saved to your collection
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map((item) => {
          const hasDiscount = item.discount_price !== null && item.discount_price < item.price;
          const currentPrice = item.discount_price || item.price;

          return (
            <div
              key={item.id}
              className="group bg-white rounded-2xl border border-slate-100 shadow-soft hover:shadow-card transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>
                <Link to={`/product/${item.slug}`} className="relative aspect-square block bg-slate-50 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeFromWishlist(item.product_id);
                    }}
                    className="absolute top-3 right-3 p-2 rounded-xl bg-white/90 text-slate-400 hover:text-rose-500 shadow-sm transition-colors"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Link>

                <div className="p-4 space-y-2">
                  <Link
                    to={`/product/${item.slug}`}
                    className="text-xs font-bold text-slate-900 hover:text-primary-600 line-clamp-2 transition-colors"
                  >
                    {item.name}
                  </Link>
                  <RatingStars rating={item.rating_avg} size="sm" showNumber totalReviews={item.rating_count} />
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-extrabold text-slate-900">${currentPrice.toFixed(2)}</span>
                    {hasDiscount && (
                      <span className="text-xs text-slate-400 line-through">${item.price.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0">
                <Button
                  size="sm"
                  variant="primary"
                  className="w-full"
                  leftIcon={<ShoppingBag className="w-4 h-4" />}
                  onClick={() => moveToCart(item.product_id)}
                  disabled={item.stock_quantity <= 0}
                >
                  {item.stock_quantity <= 0 ? 'Out of Stock' : 'Move to Cart'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
