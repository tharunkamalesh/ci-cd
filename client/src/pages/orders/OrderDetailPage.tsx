import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Package,
  Calendar,
  Truck,
  MapPin,
  CreditCard,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import api from '../../api/client';
import { Order, OrderStatus } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        const res = await api.get(`/orders/${id}`);
        if (res.data.success && res.data.data) {
          setOrder(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load order:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading order details..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-16 text-center p-8 bg-white rounded-3xl border border-slate-100 shadow-soft">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Order Not Found</h2>
        <p className="text-xs text-slate-500 mb-6">We could not retrieve details for this order.</p>
        <Link to="/orders">
          <Button variant="primary">Return to Orders</Button>
        </Link>
      </div>
    );
  }

  const steps: Array<{ key: OrderStatus; label: string; desc: string }> = [
    { key: 'confirmed', label: 'Order Confirmed', desc: 'Payment verified & order created' },
    { key: 'processing', label: 'Processing', desc: 'Items packed in warehouse' },
    { key: 'shipped', label: 'Shipped', desc: 'In transit with courier' },
    { key: 'delivered', label: 'Delivered', desc: 'Delivered to your doorstep' },
  ];

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return 0;
      case 'confirmed': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      case 'cancelled': return -1;
      default: return 0;
    }
  };

  const currentStepIdx = getStepIndex(order.status);
  const isCancelled = order.status === 'cancelled';

  const address = order.shipping_address;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header & Back button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <Link
            to="/orders"
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Orders
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {order.order_number}
            </h1>
            <Badge
              variant={
                order.status === 'delivered'
                  ? 'success'
                  : order.status === 'shipped'
                  ? 'info'
                  : order.status === 'processing'
                  ? 'purple'
                  : order.status === 'cancelled'
                  ? 'danger'
                  : 'warning'
              }
            >
              {order.status.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Placed on {new Date(order.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Live Tracking Progression Stepper */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-10 shadow-soft">
        <h3 className="text-sm font-bold text-slate-900 mb-8 flex items-center gap-2">
          <Truck className="w-4 h-4 text-primary-600" />
          <span>Real-Time Shipment Progression</span>
        </h3>

        {isCancelled ? (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3 text-xs">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>This order was cancelled. If you have questions or need a refund, please contact support.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
            {steps.map((step, idx) => {
              const isDone = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx;

              return (
                <div key={step.key} className="flex flex-col items-center text-center relative z-10">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm mb-3 transition-all ${
                      isDone
                        ? 'bg-primary-600 text-white shadow-md shadow-primary-500/25 ring-4 ring-primary-100'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <h4 className={`text-xs font-bold ${isCurrent ? 'text-primary-700' : isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                    {step.label}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-[140px] leading-tight">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Grid: Ordered Items + Shipping & Invoice Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items List */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden divide-y divide-slate-100">
          <div className="p-6">
            <h3 className="text-base font-bold text-slate-900">
              Ordered Items ({order.items?.length || 0})
            </h3>
          </div>

          {order.items?.map((item) => (
            <div key={item.id} className="p-6 flex items-center gap-4">
              <img
                src={item.product_image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'}
                alt={item.product_name}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  {item.product_name}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Qty: {item.quantity} × ${item.product_price.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <span className="text-sm font-black text-slate-900">
                  ${item.subtotal.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Shipping Address & Invoice Breakdown */}
        <div className="lg:col-span-4 space-y-6">
          {/* Shipping Address Box */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-soft space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <MapPin className="w-4 h-4 text-primary-600" /> Shipping Destination
            </h4>
            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-900">{address.fullName || address.full_name}</p>
              <p>{address.streetAddress || address.street_address}</p>
              <p>{address.city}, {address.state} {address.postalCode || address.postal_code}</p>
              <p>{address.country}</p>
              <p className="text-slate-400 pt-1">Phone: {address.phone}</p>
            </div>
          </div>

          {/* Invoice Summary */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-soft space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <CreditCard className="w-4 h-4 text-primary-600" /> Payment Summary
            </h4>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-bold text-slate-900">
                  {order.shipping_cost === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `$${order.shipping_cost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm font-black text-slate-900 pt-3 border-t border-slate-200">
                <span>Total Paid</span>
                <span className="text-lg text-primary-600">${order.total_amount.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1">
              <p><strong>Payment Method:</strong> {order.payment_method === 'mock_card' ? 'Credit Card (Mock Pay)' : 'Pay on Delivery'}</p>
              <p><strong>Status:</strong> <span className="text-emerald-600 font-bold uppercase">{order.payment_status}</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
