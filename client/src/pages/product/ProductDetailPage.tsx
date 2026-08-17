import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Zap,
  Truck,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Lock,
  Flame,
  Check,
  Package,
  Star,
  Sparkles,
} from 'lucide-react';
import api from '../../api/client';
import { Product } from '../../types';
import { ProductGallery } from '../../components/product/ProductGallery';
import { RatingStars } from '../../components/common/RatingStars';
import { ProductReviews } from '../../components/product/ProductReviews';
import { ProductGrid } from '../../components/product/ProductGrid';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const { addToCart, setIsCartOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!slug) return;
      try {
        setIsLoading(true);
        const res = await api.get(`/products/${slug}`);
        if (res.data.success && res.data.data) {
          setProduct(res.data.data);
          setQuantity(1);
        }
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductDetails();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading product details..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto my-20 text-center p-8 bg-white rounded-3xl border border-slate-100 shadow-soft">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Product Not Found</h2>
        <p className="text-xs text-slate-500 mb-6">The requested product could not be located or has been archived.</p>
        <Link to="/shop">
          <Button variant="primary">Return to Catalog</Button>
        </Link>
      </div>
    );
  }

  const isLiked = isInWishlist(product.id);
  const hasDiscount = product.discount_price !== null && product.discount_price < product.price;
  const currentPrice = product.discount_price || product.price;
  const savings = hasDiscount ? (product.price - product.discount_price!).toFixed(2) : '0.00';
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discount_price!) / product.price) * 100)
    : 0;

  const isBestSeller = product.rating_count >= 1000 && product.rating_avg >= 4.8;
  const isOverallPick = !isBestSeller && product.rating_avg >= 4.7;

  const handleAddToCart = async () => {
    setIsAdding(true);
    await addToCart(product.id, quantity);
    setIsAdding(false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);
  };

  const handleBuyNow = async () => {
    setIsAdding(true);
    const added = await addToCart(product.id, quantity);
    setIsAdding(false);
    if (added) {
      setIsCartOpen(false);
      navigate('/checkout');
    }
  };

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 flex-wrap">
          <Link to="/" className="hover:text-amber-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/shop" className="hover:text-amber-600">All Departments</Link>
          {product.category_slug && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link to={`/shop?category=${product.category_slug}`} className="hover:text-amber-600">
                {product.category_name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-bold truncate max-w-xs">{product.name}</span>
        </div>

        {/* 1. AMAZON-STYLE 3-COLUMN / 2-COLUMN MAIN PRODUCT VIEW */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Image Gallery (5 cols) */}
          <div className="lg:col-span-5">
            <ProductGallery
              images={product.images || []}
              fallbackUrl={product.primary_image}
              name={product.name}
            />
          </div>

          {/* Center Column: Product Specs & Information (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {isBestSeller && (
                <span className="px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] uppercase flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-slate-950" /> #1 Best Seller
                </span>
              )}
              {isOverallPick && (
                <span className="px-2.5 py-0.5 rounded bg-slate-900 text-white font-bold text-[10px] flex items-center gap-1">
                  <span className="text-amber-400 font-black">ShopZen's</span> Choice
                </span>
              )}
              {product.category_name && (
                <span className="text-[11px] font-bold text-sky-700 hover:underline">
                  in {product.category_name}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
              {product.name}
            </h1>

            {/* Star Rating & Social Proof */}
            <div className="flex items-center gap-2 text-xs">
              <RatingStars rating={product.rating_avg} size="sm" showNumber totalReviews={product.rating_count} />
              <span className="text-slate-300">|</span>
              <span className="text-slate-600 font-bold">
                {product.rating_count > 1000 ? '1K+ bought in past month' : '500+ bought in past month'}
              </span>
            </div>

            <div className="border-t border-slate-100 my-2"></div>

            {/* Price Box */}
            <div className="space-y-1">
              {hasDiscount && (
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-black text-xs uppercase">
                    Limited time deal
                  </span>
                  <span className="text-rose-600 font-black text-sm">
                    -{discountPercent}%
                  </span>
                </div>
              )}

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">
                  ${currentPrice.toFixed(2)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-slate-400">
                    Typical price: <span className="line-through">${product.price.toFixed(2)}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Description & Feature Bullets */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">
                About this item:
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {product.description}
              </p>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Certified authentic with official manufacturer warranty.</li>
                <li>Premium materials engineered for extreme durability and daily performance.</li>
                <li>Seamless compatibility across all modern iOS, Android, macOS, and Windows ecosystems.</li>
                <li>Full customer support with fast replacement coverage.</li>
              </ul>
            </div>
          </div>

          {/* Right Column: AMAZON BUY BOX (3 cols) */}
          <div className="lg:col-span-3 bg-slate-50/90 rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="text-2xl font-black text-slate-900">
              ${currentPrice.toFixed(2)}
            </div>

            {/* Delivery Estimation */}
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>FREE Next-Day Delivery</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Order within <strong className="text-slate-800">4 hrs 12 mins</strong> for tomorrow delivery.
              </p>
            </div>

            {/* Stock Availability */}
            <div className="text-xs font-bold">
              {product.stock_quantity > 0 ? (
                product.stock_quantity <= 5 ? (
                  <span className="text-rose-600 block">
                    ⚠️ Only {product.stock_quantity} left in stock - order soon.
                  </span>
                ) : (
                  <span className="text-emerald-700 block font-black">
                    ✓ In Stock
                  </span>
                )
              ) : (
                <span className="text-rose-600 block">
                  Currently Unavailable
                </span>
              )}
            </div>

            {/* Quantity Selector */}
            {product.stock_quantity > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">Quantity:</span>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer shadow-sm"
                >
                  {[...Array(Math.min(10, product.stock_quantity))].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Purchase CTA Buttons */}
            {product.stock_quantity > 0 && (
              <div className="space-y-2 pt-1">
                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={isAdding}
                  className={`w-full py-2.5 px-4 rounded-full text-xs font-black flex items-center justify-center gap-1.5 shadow-sm transition-all ${
                    justAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-400 hover:bg-amber-500 text-slate-950 active:scale-98'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" /> Added to Cart
                    </>
                  ) : isAdding ? (
                    'Adding to Cart...'
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" /> Add to Cart
                    </>
                  )}
                </button>

                {/* Instant Buy Now */}
                <button
                  onClick={handleBuyNow}
                  disabled={isAdding}
                  className="w-full py-2.5 px-4 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all"
                >
                  <Zap className="w-4 h-4 fill-slate-950" /> Instant Buy Now
                </button>
              </div>
            )}

            {/* Seller & Trust Info */}
            <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-500 space-y-1.5">
              <div className="flex justify-between">
                <span>Ships from</span>
                <span className="font-semibold text-slate-800">ShopZen Fulfillment</span>
              </div>
              <div className="flex justify-between">
                <span>Sold by</span>
                <span className="font-semibold text-slate-800">ShopZen Official Direct</span>
              </div>
              <div className="flex justify-between">
                <span>Returns</span>
                <span className="font-semibold text-slate-800">30-day refund/replacement</span>
              </div>
              <div className="flex items-center gap-1 text-slate-700 font-bold pt-1">
                <Lock className="w-3 h-3 text-slate-500" /> Secure transaction
              </div>
            </div>

            {/* Wishlist Toggle */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                isLiked
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-600' : ''}`} />
              {isLiked ? 'In Your Wishlist' : 'Add to Wish List'}
            </button>
          </div>
        </div>

        {/* 2. FREQUENTLY BOUGHT TOGETHER / BUNDLE SHOWCASE */}
        {product.relatedProducts && product.relatedProducts.length >= 2 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Frequently Bought Together
            </h3>

            <div className="flex flex-col md:flex-row md:items-center gap-6">
              {/* Product Thumbs */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center">
                  <img src={product.primary_image || product.images?.[0]?.image_url} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                </div>
                <span className="text-lg font-black text-slate-400">+</span>
                <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center">
                  <img src={product.relatedProducts[0].primary_image || product.relatedProducts[0].images?.[0]?.image_url} alt={product.relatedProducts[0].name} className="w-full h-full object-contain mix-blend-multiply" />
                </div>
                <span className="text-lg font-black text-slate-400">+</span>
                <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center">
                  <img src={product.relatedProducts[1].primary_image || product.relatedProducts[1].images?.[0]?.image_url} alt={product.relatedProducts[1].name} className="w-full h-full object-contain mix-blend-multiply" />
                </div>
              </div>

              {/* Bundle Action */}
              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs text-slate-500 font-bold">Bundle Price:</span>
                  <span className="text-xl font-black text-slate-900">
                    ${(currentPrice + (product.relatedProducts[0].discount_price || product.relatedProducts[0].price) + (product.relatedProducts[1].discount_price || product.relatedProducts[1].price)).toFixed(2)}
                  </span>
                </div>
                <button
                  onClick={handleAddToCart}
                  className="py-2 px-4 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-sm transition-colors"
                >
                  Add all 3 to Cart
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. VERIFIED CUSTOMER REVIEWS & RATINGS */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          <ProductReviews productId={product.id} />
        </div>

        {/* 4. SIMILAR / RELATED PRODUCTS GRID */}
        {product.relatedProducts && product.relatedProducts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">
                Customers Also Viewed
              </h3>
              <Link
                to={`/shop?category=${product.category_slug}`}
                className="text-xs font-bold text-sky-700 hover:underline"
              >
                Explore more in {product.category_name} →
              </Link>
            </div>
            <ProductGrid products={product.relatedProducts} />
          </section>
        )}
      </div>
    </div>
  );
};
