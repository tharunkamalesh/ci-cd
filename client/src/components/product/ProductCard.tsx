import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Truck, Zap, Check, Flame } from 'lucide-react';
import { Product } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isAdding, setIsAdding] = React.useState(false);
  const [justAdded, setJustAdded] = React.useState(false);

  const isLiked = isInWishlist(product.id);
  const hasDiscount = product.discount_price !== null && product.discount_price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discount_price!) / product.price) * 100)
    : 0;

  // Determine Amazon-style badge based on rating and reviews
  const isBestSeller = product.rating_count >= 1000 && product.rating_avg >= 4.8;
  const isOverallPick = !isBestSeller && product.rating_avg >= 4.7 && product.rating_count >= 500;
  const isLimitedDeal = hasDiscount && discountPercent >= 20;

  // Social proof text
  const boughtCount = product.rating_count > 1500
    ? '2K+ bought in past month'
    : product.rating_count > 800
    ? '1K+ bought in past month'
    : product.rating_count > 300
    ? '500+ bought in past month'
    : '200+ bought in past month';

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    await addToCart(product.id, 1);
    setIsAdding(false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const imageUrl =
    product.primary_image ||
    product.images?.find((img) => img.is_primary)?.image_url ||
    product.images?.[0]?.image_url ||
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden">
      {/* Product Image Container */}
      <Link to={`/product/${product.slug}`} className="relative aspect-square overflow-hidden bg-slate-50 block p-3">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Amazon-Style Badges (Top Left) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          {isBestSeller && (
            <span className="px-2.5 py-0.5 rounded-md bg-amber-500 text-slate-950 font-black text-[10px] tracking-wide uppercase flex items-center gap-1 shadow-sm">
              <Flame className="w-3 h-3 fill-slate-950" /> #1 Best Seller
            </span>
          )}
          {isOverallPick && !isBestSeller && (
            <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-bold text-[10px] tracking-wide flex items-center gap-1 shadow-sm">
              <span className="text-amber-400 font-extrabold">ShopZen's</span> Choice
            </span>
          )}
          {isLimitedDeal && (
            <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white font-black text-[10px] tracking-wide uppercase shadow-sm">
              Limited time deal
            </span>
          )}
        </div>

        {/* Wishlist Button (Top Right) */}
        <button
          onClick={handleToggleWishlist}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md shadow-sm transition-all z-10 ${
            isLiked
              ? 'bg-rose-50 text-rose-500'
              : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white'
          }`}
          title={isLiked ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500' : ''}`} />
        </button>

        {/* Discount Badge (Bottom Left of Image) */}
        {hasDiscount && (
          <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-rose-600 text-white font-black text-[11px] shadow-sm">
            -{discountPercent}%
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col justify-between space-y-2">
        <div>
          {/* Category Tag */}
          {product.category_name && (
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
              {product.category_name}
            </span>
          )}

          {/* Title */}
          <Link
            to={`/product/${product.slug}`}
            className="text-xs font-semibold text-slate-900 hover:text-primary-600 line-clamp-2 transition-colors leading-snug tracking-tight"
            title={product.name}
          >
            {product.name}
          </Link>

          {/* Rating & Review count */}
          <div className="mt-1.5 flex items-center gap-1.5">
            <RatingStars rating={product.rating_avg} size="sm" />
            <span className="text-[11px] font-bold text-slate-700">
              {Number(product.rating_avg).toFixed(1)}
            </span>
            <span className="text-[11px] text-slate-400">
              ({product.rating_count.toLocaleString()})
            </span>
          </div>

          {/* Social Proof Text */}
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            {boughtCount}
          </p>
        </div>

        {/* Pricing & Prime Shipping */}
        <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-black text-slate-900">
              ${(product.discount_price || product.price).toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

          {/* Fast Delivery Badge */}
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
            <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>FREE Next-Day Delivery</span>
          </div>

          {/* Stock Urgency Indicator */}
          <div className="text-[10px] font-bold">
            {product.stock_quantity > 0 ? (
              product.stock_quantity <= 5 ? (
                <span className="text-rose-600">
                  Only {product.stock_quantity} left in stock - order soon.
                </span>
              ) : (
                <span className="text-emerald-600 font-medium">In Stock</span>
              )
            ) : (
              <span className="text-rose-500">Currently Unavailable</span>
            )}
          </div>

          {/* Amazon-Style Quick Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock_quantity <= 0 || isAdding}
            className={`w-full mt-2 py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-400 hover:bg-amber-500 text-slate-950 active:scale-98'
            } disabled:bg-slate-200 disabled:text-slate-400`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added to Cart
              </>
            ) : isAdding ? (
              'Adding...'
            ) : product.stock_quantity <= 0 ? (
              'Out of Stock'
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
