import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Calendar,
  ChevronRight,
  Clock,
  CheckCircle2,
  Truck,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import api from '../../api/client';
import { Order, OrderStatus } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Badge } from '../../components/common/Badge';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        const res = await api.get('/orders');
        if (res.data.success && res.data.data) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load orders:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return <Badge variant="success">Delivered</Badge>;
      case 'shipped':
        return <Badge variant="info">Shipped</Badge>;
      case 'processing':
        return <Badge variant="purple">Processing</Badge>;
      case 'confirmed':
        return <Badge variant="warning">Confirmed</Badge>;
      case 'pending':
        return <Badge variant="default">Pending</Badge>;
      case 'cancelled':
        return <Badge variant="danger">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const filteredOrders =
    selectedStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === selectedStatus);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your orders..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Order History & Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review previous purchases, download invoices, and track live shipping status
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['all', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shrink-0 ${
                selectedStatus === st
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={<Package className="w-10 h-10 text-primary-600" />}
          title="No Orders Found"
          description={
            selectedStatus === 'all'
              ? "You haven't placed any orders yet. Check out our catalog to get started!"
              : `No orders found with status "${selectedStatus}".`
          }
          actionText="Explore Products"
          actionHref="/shop"
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-7 shadow-soft hover:shadow-card transition-all space-y-4"
            >
              {/* Top row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-primary-50 text-primary-600">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      {order.order_number}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(order.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total</span>
                    <span className="text-sm font-extrabold text-slate-900">
                      ${order.total_amount.toFixed(2)}
                    </span>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              </div>

              {/* Items row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-x-auto py-1 max-w-full">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100 shrink-0">
                      <img src={item.product_image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'} alt={item.product_name} className="w-10 h-10 rounded-xl object-cover" />
                      <div className="text-left pr-2">
                        <p className="text-xs font-bold text-slate-800 line-clamp-1 max-w-[140px]">{item.product_name}</p>
                        <p className="text-[11px] text-slate-500">Qty: {item.quantity} × ${item.product_price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  to={`/orders/${order.id}`}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-xs font-bold text-slate-700 hover:text-primary-600 flex items-center gap-1.5 shadow-sm transition-colors shrink-0"
                >
                  <span>Track & Details</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
