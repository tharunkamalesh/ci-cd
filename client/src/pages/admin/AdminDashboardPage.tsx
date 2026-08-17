import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  Clock,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import api from '../../api/client';
import { DashboardStats, OrderStatus } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Badge } from '../../components/common/Badge';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setIsLoading(true);
        const res = await api.get('/admin/dashboard');
        if (res.data.success && res.data.data) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  if (isLoading || !stats) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading store analytics & metrics..." />
      </div>
    );
  }

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered': return <Badge variant="success">Delivered</Badge>;
      case 'shipped': return <Badge variant="info">Shipped</Badge>;
      case 'processing': return <Badge variant="purple">Processing</Badge>;
      case 'confirmed': return <Badge variant="warning">Confirmed</Badge>;
      case 'pending': return <Badge variant="default">Pending</Badge>;
      case 'cancelled': return <Badge variant="danger">Cancelled</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Admin Analytics Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time PostgreSQL store metrics, sales revenue, and recent operations
          </p>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Revenue */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Sales</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900">
            ${stats.totalRevenue.toFixed(2)}
          </h3>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Gross store revenue
          </p>
        </div>

        {/* Total Orders */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders</span>
            <div className="p-2 rounded-xl bg-primary-50 text-primary-600">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900">{stats.totalOrders}</h3>
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            Orders processed
          </p>
        </div>

        {/* Pending Orders */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Orders</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-amber-600">{stats.pendingOrders}</h3>
          <p className="text-[11px] text-amber-700 font-semibold mt-1">
            Requires fulfillment
          </p>
        </div>

        {/* Active Products */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Catalog Items</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900">{stats.totalProducts}</h3>
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            Active products in store
          </p>
        </div>

        {/* Total Users */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Customers</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900">{stats.totalUsers}</h3>
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            Registered accounts
          </p>
        </div>
      </div>

      {/* Grid: Status Distribution & Best Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Status Distribution */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-6 shadow-soft space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
            Order Status Breakdown
          </h3>
          <div className="space-y-3">
            {Object.entries(stats.statusCounts).map(([status, count]) => {
              const pct = stats.totalOrders > 0 ? (count / stats.totalOrders) * 100 : 0;
              return (
                <div key={status} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 capitalize">
                    <span>{status}</span>
                    <span>{count} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${
                        status === 'delivered' ? 'bg-emerald-500' :
                        status === 'shipped' ? 'bg-sky-500' :
                        status === 'processing' ? 'bg-purple-500' :
                        status === 'confirmed' ? 'bg-amber-500' :
                        status === 'cancelled' ? 'bg-rose-500' : 'bg-slate-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              Top Selling Products
            </h3>
            <Link to="/admin/products" className="text-xs font-bold text-primary-600 hover:underline">
              Manage Products →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.bestSellingProducts.map((p, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-5 font-black text-slate-400 text-sm">#{idx + 1}</span>
                  <img src={p.primary_image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'} alt={p.product_name} className="w-10 h-10 rounded-xl object-cover border shrink-0" />
                  <div className="truncate">
                    <h4 className="font-bold text-slate-900 truncate">{p.product_name}</h4>
                    <p className="text-[11px] text-slate-500">{p.units_sold} units sold</p>
                  </div>
                </div>
                <span className="font-extrabold text-slate-900 shrink-0">
                  ${p.total_sales.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-soft space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">
            Recent Orders
          </h3>
          <Link to="/admin/orders" className="text-xs font-bold text-primary-600 hover:underline">
            View All Orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="pb-3">Order Number</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Total</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 font-mono font-bold text-slate-900">{o.order_number}</td>
                  <td className="py-3">
                    <p className="font-bold text-slate-800">{o.first_name} {o.last_name}</p>
                    <p className="text-[10px] text-slate-400">{o.customer_email}</p>
                  </td>
                  <td className="py-3 text-slate-500">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 font-bold text-slate-900">${o.total_amount.toFixed(2)}</td>
                  <td className="py-3">{getStatusBadge(o.status)}</td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/orders/${o.id}`}
                      className="text-primary-600 font-bold hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
