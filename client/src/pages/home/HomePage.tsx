import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Zap,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  TrendingUp,
  Award,
  ChevronRight,
  Flame,
  Clock,
  Laptop,
  Home,
  Gamepad2,
  Shirt,
  Heart,
  CheckCircle2,
  Star,
  Percent,
} from 'lucide-react';
import api from '../../api/client';
import { Product, Category } from '../../types';
import { fallbackProducts, fallbackCategories } from '../../data/fallbackData';
import { ProductCard } from '../../components/product/ProductCard';
import { Button } from '../../components/common/Button';

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Lightning deals countdown timer simulation
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 5, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setIsLoading(true);
        const [featRes, popRes, catRes] = await Promise.all([
          api.get('/products/featured'),
          api.get('/products?limit=24'),
          api.get('/categories'),
        ]);

        if (featRes.data.success && featRes.data.data.length > 0) {
          setFeaturedProducts(featRes.data.data);
        } else {
          setFeaturedProducts(fallbackProducts.filter(p => p.is_featured));
        }
        
        if (popRes.data.success && popRes.data.data.length > 0) {
          setPopularProducts(popRes.data.data);
        } else {
          setPopularProducts(fallbackProducts);
        }
        
        if (catRes.data.success && catRes.data.data.length > 0) {
          setCategories(catRes.data.data);
        } else {
          setCategories(fallbackCategories);
        }
      } catch (err) {
        console.error('Failed to load homepage data, using fallback:', err);
        setFeaturedProducts(fallbackProducts.filter(p => p.is_featured));
        setPopularProducts(fallbackProducts);
        setCategories(fallbackCategories);
      } finally {
        setIsLoading(false);
      }
    };
    loadHomeData();
  }, []);

  // Filter products by selected tab
  const filteredProducts =
    selectedCategoryTab === 'all'
      ? popularProducts
      : popularProducts.filter((p) => p.category_slug === selectedCategoryTab);

  // Lightning deal items (items with high discounts)
  const lightningDeals = popularProducts
    .filter((p) => p.discount_price && p.discount_price < p.price)
    .slice(0, 6);

  return (
    <div className="bg-slate-100/70 min-h-screen pb-16 space-y-8">
      {/* 1. AMAZON-STYLE HERO CAROUSEL / BANNER */}
      <section className="relative bg-gradient-to-b from-slate-900 via-slate-800 to-slate-100 text-white pt-8 pb-36 sm:pt-14 sm:pb-48 overflow-hidden">
        {/* Glow ambient effects */}
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/10 blur-[130px] pointer-events-none rounded-full" />
        <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-sky-500/10 blur-[140px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-xs font-bold text-amber-300">
                <Flame className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                <span>ShopZen Prime Mega Deals Event • Up to 50% OFF</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15]">
                Big Savings on Tech, <br className="hidden sm:inline" />
                Home & Creator Essentials.
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Discover over 40+ top-rated flagship items with verified reviews, Next-Day Delivery, and 30-day hassle-free returns.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <Link to="/shop">
                  <button className="py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-400/20 transition-transform active:scale-95">
                    Explore All Deals <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
                <Link to="/shop?category=electronics-gadgets">
                  <button className="py-3 px-5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm border border-slate-700 transition-colors">
                    Electronics Catalog
                  </button>
                </Link>
              </div>
            </div>

            {/* Right Hero Product Card Showcase */}
            <div className="lg:col-span-5 flex justify-center">
              {featuredProducts[0] && (
                <div className="w-full max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-5 text-slate-900 border border-white/40 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded bg-rose-600 text-white font-black text-[10px] uppercase">
                      Deal of the Day
                    </span>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-rose-500" />
                      <span>
                        {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                      </span>
                    </div>
                  </div>

                  <Link to={`/product/${featuredProducts[0].slug}`} className="block aspect-video relative overflow-hidden rounded-xl bg-slate-50">
                    <img
                      src={featuredProducts[0].primary_image || featuredProducts[0].images?.[0]?.image_url}
                      alt={featuredProducts[0].name}
                      className="w-full h-full object-contain mix-blend-multiply hover:scale-105 transition-transform"
                    />
                  </Link>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                      {featuredProducts[0].name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-lg font-black text-slate-900">
                        ${(featuredProducts[0].discount_price || featuredProducts[0].price).toFixed(2)}
                      </span>
                      {featuredProducts[0].discount_price && (
                        <span className="text-xs text-slate-400 line-through">
                          ${featuredProducts[0].price.toFixed(2)}
                        </span>
                      )}
                      <span className="text-xs font-black text-rose-600">
                        Save 20%
                      </span>
                    </div>
                  </div>

                  <Link to={`/product/${featuredProducts[0].slug}`} className="block w-full">
                    <button className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-colors">
                      Shop This Deal
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. AMAZON-STYLE 4-IN-1 QUAD FEATURE CARDS (Overlapping Hero) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-28 sm:-mt-36 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Electronics */}
          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/80 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 mb-3">Top Deals in Electronics</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {popularProducts.slice(0, 4).map((p) => (
                  <Link key={p.id} to={`/product/${p.slug}`} className="group block text-left">
                    <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden p-2 border border-slate-100 group-hover:border-amber-400 transition-colors">
                      <img src={p.primary_image || p.images?.[0]?.image_url} alt={p.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 block truncate mt-1">{p.name}</span>
                    <span className="text-[11px] font-black text-slate-900">${(p.discount_price || p.price).toFixed(2)}</span>
                  </Link>
                ))}
              </div>
            </div>
            <Link to="/shop?category=electronics-gadgets" className="text-xs font-bold text-sky-700 hover:text-amber-600 hover:underline flex items-center gap-1">
              See all electronics <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2: Computers & Accessories */}
          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/80 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 mb-3">Creator Desk & Laptops</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {popularProducts.slice(6, 10).map((p) => (
                  <Link key={p.id} to={`/product/${p.slug}`} className="group block text-left">
                    <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden p-2 border border-slate-100 group-hover:border-amber-400 transition-colors">
                      <img src={p.primary_image || p.images?.[0]?.image_url} alt={p.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 block truncate mt-1">{p.name}</span>
                    <span className="text-[11px] font-black text-slate-900">${(p.discount_price || p.price).toFixed(2)}</span>
                  </Link>
                ))}
              </div>
            </div>
            <Link to="/shop?category=computers-peripherals" className="text-xs font-bold text-sky-700 hover:text-amber-600 hover:underline flex items-center gap-1">
              Shop PC accessories <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3: Smart Living & Kitchen */}
          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/80 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 mb-3">Smart Home & Kitchen</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {popularProducts.slice(17, 21).map((p) => (
                  <Link key={p.id} to={`/product/${p.slug}`} className="group block text-left">
                    <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden p-2 border border-slate-100 group-hover:border-amber-400 transition-colors">
                      <img src={p.primary_image || p.images?.[0]?.image_url} alt={p.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 block truncate mt-1">{p.name}</span>
                    <span className="text-[11px] font-black text-slate-900">${(p.discount_price || p.price).toFixed(2)}</span>
                  </Link>
                ))}
              </div>
            </div>
            <Link to="/shop?category=smart-home-appliances" className="text-xs font-bold text-sky-700 hover:text-amber-600 hover:underline flex items-center gap-1">
              Explore home essentials <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 4: Audio & Gaming */}
          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/80 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900 mb-3">Audio & Gaming Gear</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {popularProducts.slice(12, 16).map((p) => (
                  <Link key={p.id} to={`/product/${p.slug}`} className="group block text-left">
                    <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden p-2 border border-slate-100 group-hover:border-amber-400 transition-colors">
                      <img src={p.primary_image || p.images?.[0]?.image_url} alt={p.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 block truncate mt-1">{p.name}</span>
                    <span className="text-[11px] font-black text-slate-900">${(p.discount_price || p.price).toFixed(2)}</span>
                  </Link>
                ))}
              </div>
            </div>
            <Link to="/shop?category=audio-headphones" className="text-xs font-bold text-sky-700 hover:text-amber-600 hover:underline flex items-center gap-1">
              Discover audio gear <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. TODAY'S LIGHTNING DEALS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
          {/* Header with Countdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-black shadow-md shadow-rose-600/20">
                <Flame className="w-5 h-5 fill-white" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">Today's Lightning Deals</h2>
                <p className="text-xs text-slate-500 font-medium">Limited quantities available at special promotional prices</p>
              </div>
            </div>

            {/* Live Countdown */}
            <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold shrink-0">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Ends in:</span>
              <span className="text-amber-400 font-mono text-sm">
                {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Deals Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {lightningDeals.map((product, idx) => {
              const discount = Math.round(((product.price - product.discount_price!) / product.price) * 100);
              const claimedPct = 65 + (idx * 5) % 30; // realistic claimed %

              return (
                <div key={product.id} className="group flex flex-col justify-between p-3 rounded-2xl bg-slate-50/80 hover:bg-white hover:shadow-md border border-slate-100 transition-all">
                  <Link to={`/product/${product.slug}`} className="block aspect-square relative rounded-xl bg-white p-2 overflow-hidden mb-2">
                    <img src={product.primary_image || product.images?.[0]?.image_url} alt={product.name} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform" />
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-rose-600 text-white font-black text-[10px]">
                      -{discount}%
                    </span>
                  </Link>

                  <div>
                    <span className="text-[11px] font-black text-rose-600 block">Limited time deal</span>
                    <Link to={`/product/${product.slug}`} className="text-xs font-bold text-slate-900 hover:text-sky-600 line-clamp-1 mt-0.5">
                      {product.name}
                    </Link>

                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-sm font-black text-slate-900">${product.discount_price?.toFixed(2)}</span>
                      <span className="text-[11px] text-slate-400 line-through">${product.price.toFixed(2)}</span>
                    </div>

                    {/* Claimed Progress Bar */}
                    <div className="mt-2 space-y-1">
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: `${claimedPct}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-500 font-bold block">{claimedPct}% Claimed</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. BEST SELLERS / STOREFRONT CATALOG WITH DEPARTMENT TABS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
              Best Sellers & Trending Products
            </h2>
            <p className="text-xs text-slate-500">Explore customer favorites with verified 4.7+ star reviews</p>
          </div>

          {/* Department Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedCategoryTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                selectedCategoryTab === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              All Departments
            </button>
            {categories.slice(0, 6).map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategoryTab(c.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                  selectedCategoryTab === c.slug
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.slice(0, 12).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center pt-4">
          <Link to="/shop">
            <button className="py-3 px-8 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-bold text-xs sm:text-sm shadow-sm transition-all hover:shadow">
              Browse All 40+ Items in Full Catalog →
            </button>
          </Link>
        </div>
      </section>

      {/* 5. AMAZON-STYLE CUSTOMER VALUE PROPOSITIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-3.5 p-2">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">FREE Next-Day Delivery</h4>
              <p className="text-[11px] text-slate-500">On all eligible orders over $35</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-2">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">30-Day Free Returns</h4>
              <p className="text-[11px] text-slate-500">Hassle-free refunds or replacements</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-2">
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">100% Secure Checkout</h4>
              <p className="text-[11px] text-slate-500">256-bit encrypted transactions</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-2">
            <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">24/7 Expert Support</h4>
              <p className="text-[11px] text-slate-500">Live chat & dedicated specialists</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
