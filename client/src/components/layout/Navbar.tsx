import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Search,
  User as UserIcon,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  Package,
  LogOut,
  Sparkles,
  Zap,
  MapPin,
  Flame,
  Star,
  Laptop,
  Headphones,
  Home,
  Gamepad2,
  Shirt,
  Percent,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import api from '../../api/client';
import { Category } from '../../types';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, setIsCartOpen } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isAllDeptsModalOpen, setIsAllDeptsModalOpen] = useState(false);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data.success && res.data.data) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCats();
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setIsAllDeptsModalOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let url = '/shop';
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.append('search', searchQuery.trim());
    }
    if (selectedDept !== 'all') {
      params.append('category', selectedDept);
    }
    const queryString = params.toString();
    navigate(queryString ? `/shop?${queryString}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-md">
      {/* 1. TOP UTILITY & PROMO BAR */}
      <div className="bg-slate-950 text-slate-300 text-[11px] font-medium py-1 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
              <Sparkles className="w-3 h-3" /> Mega Deals Week
            </span>
            <span className="hidden md:inline text-slate-400">
              | Up to 50% OFF top tech & home | Free Next-Day Delivery with code <strong className="text-white">ZEN20</strong>
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="hidden sm:inline text-slate-300">⚡ 24/7 Customer Support</span>
            {isAdmin && (
              <Link to="/admin" className="text-amber-400 font-bold hover:underline flex items-center gap-1">
                <LayoutDashboard className="w-3 h-3" /> Admin Portal
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 2. PRIMARY AMAZON-STYLE NAVBAR */}
      <div className="bg-slate-900 text-white px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group py-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-500 flex items-center justify-center text-slate-950 shadow-md font-black">
              <Zap className="w-5 h-5 fill-slate-950" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-white leading-none">
                Shop<span className="text-amber-400">Zen</span>
              </span>
              <span className="text-[9px] font-bold text-slate-400 tracking-widest uppercase mt-0.5">
                Prime Marketplace
              </span>
            </div>
          </Link>

          {/* Deliver To Pin Indicator */}
          <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded hover:outline hover:outline-1 hover:outline-white cursor-pointer text-left shrink-0">
            <MapPin className="w-4 h-4 text-slate-300 shrink-0" />
            <div className="flex flex-col text-[11px] leading-tight">
              <span className="text-slate-400 text-[10px]">Deliver to</span>
              <span className="font-bold text-white">New York 10012</span>
            </div>
          </div>

          {/* Amazon-Style Integrated Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-3xl hidden md:flex items-center">
            <div className="flex w-full rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-amber-400 bg-white">
              {/* Department Dropdown */}
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-2.5 border-r border-slate-200 focus:outline-none cursor-pointer max-w-[150px] truncate"
              >
                <option value="all">All Departments</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* Text Input */}
              <input
                type="text"
                placeholder="Search 50+ items, electronics, headphones, kitchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
              />

              {/* Search Button */}
              <button
                type="submit"
                className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-5 flex items-center justify-center transition-colors font-bold"
                title="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right Action Icons & Account */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Account & Lists */}
            <div className="relative">
              {isAuthenticated ? (
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:outline hover:outline-1 hover:outline-white transition-all text-left"
                >
                  <div className="flex flex-col text-[11px] leading-tight">
                    <span className="text-slate-400 text-[10px]">Hello, {user?.firstName || 'Customer'}</span>
                    <span className="font-bold text-white flex items-center gap-1">
                      Account & Lists <ChevronDown className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex flex-col text-[11px] leading-tight px-2.5 py-1.5 rounded hover:outline hover:outline-1 hover:outline-white"
                >
                  <span className="text-slate-400 text-[10px]">Hello, sign in</span>
                  <span className="font-bold text-white flex items-center gap-1">
                    Account & Lists
                  </span>
                </Link>
              )}

              {/* Account Dropdown Menu */}
              {isUserMenuOpen && isAuthenticated && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 text-slate-800 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-xs font-bold text-slate-900">{user?.firstName} {user?.lastName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                      {user?.role}
                    </span>
                  </div>

                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <UserIcon className="w-4 h-4 text-slate-400" /> Your Profile & Addresses
                  </Link>
                  <Link
                    to="/orders"
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Package className="w-4 h-4 text-slate-400" /> Your Orders & Tracking
                  </Link>
                  <Link
                    to="/wishlist"
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Heart className="w-4 h-4 text-slate-400" /> Your Wishlist ({wishlist.length})
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-amber-600 hover:bg-amber-50"
                    >
                      <LayoutDashboard className="w-4 h-4" /> Admin Management
                    </Link>
                  )}

                  <div className="border-t border-slate-100 my-1"></div>
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 text-left"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Returns & Orders */}
            <Link
              to={isAuthenticated ? "/orders" : "/login"}
              className="hidden sm:flex flex-col text-[11px] leading-tight px-2.5 py-1.5 rounded hover:outline hover:outline-1 hover:outline-white"
            >
              <span className="text-slate-400 text-[10px]">Returns</span>
              <span className="font-bold text-white">& Orders</span>
            </Link>

            {/* Wishlist Link */}
            <Link
              to="/wishlist"
              className="relative p-2 rounded hover:outline hover:outline-1 hover:outline-white text-slate-300 hover:text-white"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded hover:outline hover:outline-1 hover:outline-white text-white transition-all font-bold text-xs"
            >
              <div className="relative">
                <ShoppingBag className="w-6 h-6 text-amber-400" />
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black flex items-center justify-center shadow-sm">
                  {cart?.totalItems || 0}
                </span>
              </div>
              <span className="hidden sm:inline font-black text-sm">Cart</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded text-slate-300 hover:text-white"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-2.5 md:hidden">
          <div className="flex w-full rounded-lg overflow-hidden bg-white">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-amber-400 text-slate-950 px-4 flex items-center justify-center font-bold"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* 3. AMAZON-STYLE SUB-NAVIGATION STRIP */}
      <div className="bg-slate-800 text-white px-4 sm:px-6 lg:px-8 py-1.5 text-xs font-medium overflow-x-auto scrollbar-none border-b border-slate-700">
        <div className="max-w-7xl mx-auto flex items-center gap-5 whitespace-nowrap">
          {/* All Departments Button */}
          <Link
            to="/shop"
            className="flex items-center gap-1.5 font-bold hover:text-amber-400 transition-colors py-1 px-2 rounded hover:bg-slate-700/50"
          >
            <Menu className="w-4 h-4" />
            <span>All Departments</span>
          </Link>

          {/* Quick Links */}
          <Link to="/shop?sort=popular" className="flex items-center gap-1 text-amber-300 font-bold hover:text-white transition-colors">
            <Flame className="w-3.5 h-3.5 fill-amber-300" /> Today's Lightning Deals
          </Link>
          <Link to="/shop?sort=popular" className="flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors">
            <Star className="w-3.5 h-3.5" /> Best Sellers
          </Link>
          <Link to="/shop?category=electronics-gadgets" className="flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors">
            <Zap className="w-3.5 h-3.5" /> Electronics
          </Link>
          <Link to="/shop?category=computers-peripherals" className="flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors">
            <Laptop className="w-3.5 h-3.5" /> Computers
          </Link>
          <Link to="/shop?category=audio-headphones" className="flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors">
            <Headphones className="w-3.5 h-3.5" /> Audio & Sound
          </Link>
          <Link to="/shop?category=smart-home-appliances" className="flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors">
            <Home className="w-3.5 h-3.5" /> Smart Home
          </Link>
          <Link to="/shop?category=gaming-consoles" className="flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors">
            <Gamepad2 className="w-3.5 h-3.5" /> Gaming
          </Link>
          <Link to="/shop?category=fashion-watches" className="flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors">
            <Shirt className="w-3.5 h-3.5" /> Fashion & Bags
          </Link>
          <Link to="/shop" className="flex items-center gap-1 text-emerald-400 font-bold hover:text-white transition-colors">
            <Percent className="w-3.5 h-3.5" /> Prime Coupons
          </Link>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 text-white border-t border-slate-800 px-4 py-4 space-y-4 animate-in slide-in-from-top duration-200">
          <div className="space-y-1">
            <Link to="/" className="block py-2 text-sm font-bold text-amber-400">Home</Link>
            <Link to="/shop" className="block py-2 text-sm font-bold text-white">All Products Catalog</Link>
            <Link to="/shop?sort=popular" className="block py-2 text-sm font-semibold text-slate-300">Today's Deals</Link>
          </div>

          <div className="border-t border-slate-800 pt-3">
            <h4 className="text-xs font-black uppercase text-slate-400 mb-2">Shop by Category</h4>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/shop?category=${c.slug}`}
                  className="text-xs text-slate-300 hover:text-amber-400 py-1"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link to="/profile" className="block text-xs font-semibold text-slate-300">Your Account</Link>
                <Link to="/orders" className="block text-xs font-semibold text-slate-300">Your Orders</Link>
                <button onClick={logout} className="block text-xs font-bold text-rose-400">Sign Out</button>
              </div>
            ) : (
              <Link to="/login" className="block w-full py-2.5 rounded-lg bg-amber-400 text-slate-950 font-black text-center text-xs">
                Sign In to ShopZen
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
