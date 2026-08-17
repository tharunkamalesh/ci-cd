import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  RotateCcw,
  XCircle,
  MapPin,
  Calendar,
  CreditCard,
} from 'lucide-react';
import api from '../../api/client';
import { Order, OrderStatus, Pagination as PaginationType } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { Button } from '../../components/common/Button';
import { useToast } from '../../context/ToastContext';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  // View / Edit Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus>('pending');
  const [isSavingStatus, setIsSavingStatus] = useState(false);

  const { success, error: showError } = useToast();

  const fetchOrders = async (page = 1) => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
      });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/admin/orders?${params.toString()}`);
      if (res.data.success) {
        setOrders(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(1);
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders(1);
  };

  const openOrderDetails = async (order: Order) => {
    try {
      const res = await api.get(`/orders/${order.id}`);
      if (res.data.success) {
        setSelectedOrder(res.data.data);
        setUpdatingStatus(res.data.data.status);
      }
    } catch (err) {
      showError('Failed to fetch order details', 'Error');
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    try {
      setIsSavingStatus(true);
      const res = await api.put(`/orders/${selectedOrder.id}/status`, {
        status: updatingStatus,
      });
      if (res.data.success) {
        success(`Order status updated to ${updatingStatus}`, 'Status Updated');
        setSelectedOrder({ ...selectedOrder, status: updatingStatus });
        fetchOrders(pagination.page);
      }
    } catch (err: any) {
      showError(err.message || 'Failed to update order status', 'Error');
    } finally {
      setIsSavingStatus(false);
    }
  };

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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">Store Orders Fulfillment</h1>
        <p className="text-xs text-slate-500 mt-0.5">Track, review customer shipping destinations, and update delivery statuses</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search order number or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-primary-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{o.order_number}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-800">{o.first_name} {o.last_name}</p>
                    <p className="text-[10px] text-slate-400">{o.customer_email}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-slate-600 font-semibold">
                    {o.item_count || 1} items
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    ${o.total_amount.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(o.status)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                      onClick={() => openOrderDetails(o)}
                    >
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => fetchOrders(page)}
          />
        </div>
      </div>

      {/* Order Details & Status Update Modal */}
      <Modal
        isOpen={selectedOrder !== null}
        onClose={() => setSelectedOrder(null)}
        maxWidth="2xl"
        title={`Order Details: ${selectedOrder?.order_number || ''}`}
      >
        {selectedOrder && (
          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
            {/* Status Changer Banner */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Status</span>
                <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={updatingStatus}
                  onChange={(e) => setUpdatingStatus(e.target.value as OrderStatus)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={handleUpdateStatus}
                  isLoading={isSavingStatus}
                >
                  Update
                </Button>
              </div>
            </div>

            {/* Customer & Shipping Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-1 text-xs">
                <h4 className="font-bold text-slate-900 mb-1">Customer Information</h4>
                <p><strong>Name:</strong> {selectedOrder.first_name} {selectedOrder.last_name}</p>
                <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
                <p><strong>Phone:</strong> {selectedOrder.customer_phone || selectedOrder.shipping_address?.phone}</p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-1 text-xs">
                <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-primary-600" /> Shipping Destination
                </h4>
                <p>{selectedOrder.shipping_address?.streetAddress || selectedOrder.shipping_address?.street_address}</p>
                <p>{selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state} {selectedOrder.shipping_address?.postalCode || selectedOrder.shipping_address?.postal_code}</p>
                <p>{selectedOrder.shipping_address?.country}</p>
              </div>
            </div>

            {/* Line items list */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Order Items ({selectedOrder.items?.length || 0})
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="p-3 flex items-center justify-between gap-3 text-xs bg-white">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={item.product_image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'} alt={item.product_name} className="w-9 h-9 rounded-lg object-cover border shrink-0" />
                      <div className="truncate">
                        <p className="font-bold text-slate-800 truncate">{item.product_name}</p>
                        <p className="text-[11px] text-slate-400">Qty: {item.quantity} × ${item.product_price.toFixed(2)}</p>
                      </div>
                    </div>
                    <span className="font-extrabold text-slate-900 shrink-0">
                      ${item.subtotal.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order financial totals */}
            <div className="p-4 rounded-2xl bg-slate-50 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal:</span>
                <span className="font-bold text-slate-800">${selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Shipping:</span>
                <span className="font-bold text-slate-800">${selectedOrder.shipping_cost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-slate-900 pt-1.5 border-t border-slate-200 text-sm">
                <span>Total Amount:</span>
                <span className="text-primary-600">${selectedOrder.total_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
