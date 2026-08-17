import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  Truck,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShoppingBag,
  Plus,
} from 'lucide-react';
import api from '../../api/client';
import { Address } from '../../types';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const CheckoutPage: React.FC = () => {
  const { cart, refreshCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | 'new'>('new');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);

  // Address form fields
  const [fullName, setFullName] = useState(user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [saveToProfile, setSaveToProfile] = useState(true);

  // Mock Payment state
  const [paymentMethod, setPaymentMethod] = useState('mock_card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }

    const loadAddresses = async () => {
      try {
        setIsLoadingAddresses(true);
        const res = await api.get('/users/addresses');
        if (res.data.success && res.data.data) {
          const addrs: Address[] = res.data.data;
          setSavedAddresses(addrs);
          const defaultAddr = addrs.find((a) => a.is_default) || addrs[0];
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr.id);
            setFullName(defaultAddr.full_name);
            setPhone(defaultAddr.phone);
            setStreetAddress(defaultAddr.street_address);
            setCity(defaultAddr.city);
            setState(defaultAddr.state);
            setPostalCode(defaultAddr.postal_code);
            setCountry(defaultAddr.country);
          }
        }
      } catch (err) {
        console.error('Failed to load addresses:', err);
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    loadAddresses();
  }, [isAuthenticated, navigate, user]);

  const handleSelectSavedAddress = (addr: Address) => {
    setSelectedAddressId(addr.id);
    setFullName(addr.full_name);
    setPhone(addr.phone);
    setStreetAddress(addr.street_address);
    setCity(addr.city);
    setState(addr.state);
    setPostalCode(addr.postal_code);
    setCountry(addr.country);
  };

  const handleNewAddressClick = () => {
    setSelectedAddressId('new');
    setFullName(user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '');
    setPhone(user?.phone || '');
    setStreetAddress('');
    setCity('');
    setState('');
    setPostalCode('');
    setCountry('United States');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !phone.trim() || !streetAddress.trim() || !city.trim() || !state.trim() || !postalCode.trim()) {
      showError('Please complete all required shipping address fields.', 'Validation Error');
      return;
    }

    if (cart.items.length === 0) {
      showError('Your cart is empty. Please add items before placing an order.', 'Cart Empty');
      navigate('/shop');
      return;
    }

    try {
      setIsPlacingOrder(true);

      // Optionally save new address to profile
      if (selectedAddressId === 'new' && saveToProfile) {
        try {
          await api.post('/users/addresses', {
            fullName: fullName.trim(),
            phone: phone.trim(),
            streetAddress: streetAddress.trim(),
            city: city.trim(),
            state: state.trim(),
            postalCode: postalCode.trim(),
            country: country.trim(),
            isDefault: savedAddresses.length === 0,
          });
        } catch (err) {
          // Ignore address save error and proceed with order
        }
      }

      const shippingAddressPayload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        streetAddress: streetAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
      };

      const res = await api.post('/orders', {
        shippingAddress: shippingAddressPayload,
        paymentMethod,
      });

      if (res.data.success && res.data.data) {
        const order = res.data.data;
        success(`Order #${order.order_number} confirmed! Thank you for your purchase.`, 'Order Placed');
        await refreshCart();
        navigate(`/orders/${order.id}`);
      }
    } catch (err: any) {
      showError(err.message || 'Failed to place order', 'Order Failed');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (cart.items.length === 0 && !isPlacingOrder) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Your Cart is Empty</h2>
        <p className="text-xs text-slate-500 mb-6">Add items to your cart before proceeding to checkout.</p>
        <Link to="/shop">
          <Button variant="primary">Browse Catalog</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Secure Checkout
        </h1>
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          <span>256-bit encrypted checkout with mock payment demonstration</span>
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Shipping Address & Payment Selection */}
        <div className="lg:col-span-8 space-y-8">
          {/* STEP 1: Shipping Address */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-sm">
                  1
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Shipping Address
                </h3>
              </div>
              {savedAddresses.length > 0 && (
                <button
                  type="button"
                  onClick={handleNewAddressClick}
                  className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Use New Address
                </button>
              )}
            </div>

            {/* Saved Addresses Selector */}
            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => handleSelectSavedAddress(addr)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedAddressId === addr.id
                        ? 'border-primary-600 bg-primary-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">{addr.full_name}</span>
                      {selectedAddressId === addr.id && (
                        <CheckCircle2 className="w-4 h-4 text-primary-600" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{addr.street_address}</p>
                    <p className="text-xs text-slate-500">{addr.city}, {addr.state} {addr.postal_code}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{addr.phone}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Address Input Form */}
            {(selectedAddressId === 'new' || savedAddresses.length === 0) && (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    placeholder="e.g. Alex Morgan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                  <Input
                    label="Phone Number *"
                    placeholder="e.g. +1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <Input
                  label="Street Address *"
                  placeholder="e.g. 742 Evergreen Terrace, Apt 4B"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  required
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <Input
                    label="City *"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                  <Input
                    label="State / Province *"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                  <Input
                    label="Postal Code *"
                    placeholder="ZIP"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={saveToProfile}
                    onChange={(e) => setSaveToProfile(e.target.checked)}
                    className="w-4 h-4 rounded text-primary-600 border-slate-300"
                  />
                  <span>Save this address for future purchases</span>
                </label>
              </div>
            )}
          </div>

          {/* STEP 2: Mock Payment Gateway */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-sm">
                  2
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Payment Method (Mock Gateway)
                </h3>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                ✓ Demo Testing Safe
              </span>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setPaymentMethod('mock_card')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                    paymentMethod === 'mock_card'
                      ? 'border-primary-600 bg-primary-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-primary-600" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Credit / Debit Card</h4>
                      <p className="text-[10px] text-slate-500">Instant Mock Card Simulation</p>
                    </div>
                  </div>
                  {paymentMethod === 'mock_card' && <CheckCircle2 className="w-4 h-4 text-primary-600" />}
                </div>

                <div
                  onClick={() => setPaymentMethod('mock_cod')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                    paymentMethod === 'mock_cod'
                      ? 'border-primary-600 bg-primary-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-emerald-600" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Pay on Delivery</h4>
                      <p className="text-[10px] text-slate-500">Cash / Card upon arrival</p>
                    </div>
                  </div>
                  {paymentMethod === 'mock_cod' && <CheckCircle2 className="w-4 h-4 text-primary-600" />}
                </div>
              </div>

              {/* Demo card inputs */}
              {paymentMethod === 'mock_card' && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-bold text-slate-800">Demo Card Auto-Filled:</span>
                    <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded font-mono">Simulated Sandbox</span>
                  </div>
                  <Input
                    label="Card Number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Expiry Date"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                    <Input
                      label="Security Code (CVC)"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Order Summary & Confirm Button */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-soft space-y-6 sticky top-28">
          <h3 className="text-base font-bold text-slate-900 pb-4 border-b border-slate-100">
            Order Review ({cart.totalItems} items)
          </h3>

          {/* Mini items preview */}
          <div className="max-h-60 overflow-y-auto space-y-3 divide-y divide-slate-100 pr-1">
            {cart.items.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img src={item.imageUrl} alt={item.name} className="w-10 h-10 rounded-xl object-cover border shrink-0" />
                  <div className="truncate">
                    <p className="font-bold text-slate-900 truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-bold text-slate-900 shrink-0">${item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="space-y-2.5 text-xs text-slate-600 pt-4 border-t border-slate-100">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900">${cart.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-bold text-slate-900">
                {cart.shippingCost === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `$${cart.shippingCost.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between items-center text-base font-black text-slate-900 pt-3 border-t border-slate-200">
              <span>Total Payable</span>
              <span className="text-xl text-primary-600">${cart.total.toFixed(2)}</span>
            </div>
          </div>

          <Button
            size="lg"
            variant="primary"
            type="submit"
            className="w-full"
            isLoading={isPlacingOrder}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Complete Order
          </Button>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>PostgreSQL transaction with atomic inventory lock</span>
          </div>
        </div>
      </form>
    </div>
  );
};
