import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Truck, RotateCcw, Headphones, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      {/* Features Value Strip */}
      <div className="border-b border-slate-800/80 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-800/40 border border-slate-800">
            <div className="p-2.5 rounded-xl bg-primary-950 text-primary-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-slate-100 text-sm">Free Express Shipping</h5>
              <p className="text-[11px] text-slate-400">On all orders over $100</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-800/40 border border-slate-800">
            <div className="p-2.5 rounded-xl bg-emerald-950 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-slate-100 text-sm">2-Year Warranty</h5>
              <p className="text-[11px] text-slate-400">100% authentic guarantee</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-800/40 border border-slate-800">
            <div className="p-2.5 rounded-xl bg-amber-950 text-amber-400">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-slate-100 text-sm">30-Day Hassle-Free Returns</h5>
              <p className="text-[11px] text-slate-400">Money back guarantee</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-800/40 border border-slate-800">
            <div className="p-2.5 rounded-xl bg-sky-950 text-sky-400">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-slate-100 text-sm">24/7 Expert Support</h5>
              <p className="text-[11px] text-slate-400">Dedicated customer care</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Col */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-primary-600 to-sky-400 flex items-center justify-center text-white shadow-md">
                <Zap className="w-5 h-5 fill-white" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Shop<span className="text-primary-500">Zen</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              ShopZen is a full-stack, production-grade e-commerce platform engineered with PostgreSQL, REST architecture, and React. Built for lightning-fast performance, rock-solid security, and next-gen customer experiences.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2">
              <span>Demo Platform Ready for AWS EC2 & Docker deployment</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Shop Catalog</h4>
            <ul className="flex flex-col gap-2">
              <li><Link to="/shop?category=audio-headphones" className="hover:text-white transition-colors">Audio & Headphones</Link></li>
              <li><Link to="/shop?category=smart-wearables" className="hover:text-white transition-colors">Smart Wearables</Link></li>
              <li><Link to="/shop?category=computers-peripherals" className="hover:text-white transition-colors">Computers & Desk Gear</Link></li>
              <li><Link to="/shop?category=smart-home" className="hover:text-white transition-colors">Smart Home</Link></li>
              <li><Link to="/shop?category=gaming-gear" className="hover:text-white transition-colors">Esports & Gaming</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Customer Service</h4>
            <ul className="flex flex-col gap-2">
              <li><Link to="/orders" className="hover:text-white transition-colors">Track Orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Saved Wishlist</Link></li>
              <li><Link to="/profile" className="hover:text-white transition-colors">Account Settings</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Sign In / Register</Link></li>
            </ul>
          </div>

          {/* Admin & Tech */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Administration</h4>
            <ul className="flex flex-col gap-2">
              <li><Link to="/admin" className="hover:text-amber-400 font-semibold transition-colors">Admin Dashboard</Link></li>
              <li><Link to="/admin/products" className="hover:text-white transition-colors">Manage Inventory</Link></li>
              <li><Link to="/admin/orders" className="hover:text-white transition-colors">Order Fulfillment</Link></li>
              <li><Link to="/admin/users" className="hover:text-white transition-colors">User Management</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} ShopZen Platform. All rights reserved.</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>React + TypeScript + Tailwind CSS + PostgreSQL</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
