import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Truck,
  ShieldCheck,
  Tag,
  ArrowLeft,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  const freeShippingThreshold = 100;
  const progressToFreeShipping = Math.min(100, (cart.subtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cart.subtotal);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'ZEN20') {
      setDiscountPercent(20);
      success('Promo code ZEN20 applied! 20% discount granted.', 'Discount Applied');
    } else {
      showError('Invalid promo code. Try using ZEN20 for 20% off.', 'Promo Error');
    }
  };

  const discountAmount = (cart.subtotal * discountPercent) / 100;
  const finalSubtotal = Math.max(0, cart.subtotal - discountAmount);
  const finalTotal = parseFloat((finalSubtotal + cart.shippingCost).toFixed(2));

  if (cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={<ShoppingBag className="w-10 h-10 text-primary-600" />}
          title="Your Shopping Cart is Empty"
          description="Looks like you haven't added anything to your cart yet. Explore our curated selection of flagship electronics, wearables, and audio gear."
          actionText="Start Shopping"
          actionHref="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Shopping Cart
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'} ready for checkout
          </p>
        </div>

        <button
          onClick={() => setIsClearModalOpen(true)}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Trash2 className="w-4 h-4" /> Clear Entire Cart
        </button>
      </div>

      {/* Free Shipping Progress Alert */}
      <div className="p-4 rounded-2xl bg-primary-50/70 border border-primary-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary-100 text-primary-700">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            {cart.subtotal >= freeShippingThreshold ? (
              <p className="text-xs font-bold text-emerald-800">
                🎉 Congratulations! You have unlocked FREE Express Shipping.
              </p>
            ) : (
              <p className="text-xs font-semibold text-primary-900">
                Add <strong className="text-primary-700">${remainingForFreeShipping.toFixed(2)}</strong> more to unlock <strong className="text-emerald-700">FREE Shipping</strong>
              </p>
            )}
          </div>
        </div>

        <div className="w-full sm:w-48 bg-primary-200/70 rounded-full h-2 overflow-hidden">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressToFreeShipping}%` }}
          />
        </div>
      </div>

      {/* Main Grid: Cart Items List + Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden divide-y divide-slate-100">
          {cart.items.map((item) => (
            <div key={item.id} className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              {/* Product Thumbnail */}
              <Link
                to={`/product/${item.slug}`}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0 group"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </Link>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${item.slug}`}
                  className="text-sm font-bold text-slate-900 hover:text-primary-600 line-clamp-2 transition-colors"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-slate-500 mt-1">
                  Unit Price: <strong className="text-slate-800">${item.unitPrice.toFixed(2)}</strong>
                </p>
                {item.stockQuantity <= 5 && (
                  <span className="text-[10px] text-amber-600 font-bold">
                    Only {item.stockQuantity} available
                  </span>
                )}
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-4 self-end sm:self-auto">
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="p-2 text-slate-500 hover:text-slate-800 disabled:opacity-30"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-bold text-slate-800 min-w-[28px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    disabled={item.quantity >= item.stockQuantity}
                    className="p-2 text-slate-500 hover:text-slate-800 disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right min-w-[70px]">
                  <span className="text-sm font-extrabold text-slate-900">
                    ${item.subtotal.toFixed(2)}
                  </span>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="p-4 bg-slate-50/50 flex items-center justify-between">
            <Link
              to="/shop"
              className="text-xs font-bold text-slate-600 hover:text-primary-600 flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary Box */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-soft space-y-6 sticky top-28">
          <h3 className="text-lg font-bold text-slate-900 pb-4 border-b border-slate-100">
            Order Summary
          </h3>

          {/* Promo Code Input */}
          <form onSubmit={handleApplyPromo} className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-primary-600" /> Promo Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. ZEN20"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 uppercase font-semibold focus:outline-none focus:border-primary-500"
              />
              <Button size="sm" variant="secondary" type="submit">
                Apply
              </Button>
            </div>
          </form>

          {/* Calculation Breakdown */}
          <div className="space-y-3 text-xs text-slate-600 pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <span>Subtotal ({cart.totalItems} items)</span>
              <span className="font-bold text-slate-900">${cart.subtotal.toFixed(2)}</span>
            </div>

            {discountPercent > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Promo Discount ({discountPercent}%)</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Estimated Shipping</span>
              <span className="font-bold text-slate-900">
                {cart.shippingCost === 0 ? (
                  <span className="text-emerald-600 font-bold">FREE</span>
                ) : (
                  `$${cart.shippingCost.toFixed(2)}`
                )}
              </span>
            </div>

            <div className="flex justify-between items-center text-base font-black text-slate-900 pt-4 border-t border-slate-200">
              <span>Total</span>
              <span className="text-xl text-primary-600">${finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <Button
            size="lg"
            variant="primary"
            className="w-full"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout
          </Button>

          {/* Guarantee pill */}
          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Guaranteed Safe & Secure Checkout</span>
          </div>
        </div>
      </div>

      {/* Clear Cart Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={async () => {
          await clearCart();
          setIsClearModalOpen(false);
        }}
        title="Clear Shopping Cart?"
        message="Are you sure you want to remove all items from your shopping cart? This action cannot be undone."
        confirmText="Clear Cart"
      />
    </div>
  );
};
