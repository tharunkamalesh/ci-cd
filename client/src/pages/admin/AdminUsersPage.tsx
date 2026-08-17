import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  ShieldCheck,
  User,
  CheckCircle2,
  XCircle,
  ShieldAlert,
} from 'lucide-react';
import api from '../../api/client';
import { UserRole, UserStatus, Pagination as PaginationType } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Pagination } from '../../components/common/Pagination';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

interface UserItem {
  id: number;
  email: string;
  role: UserRole;
  status: UserStatus;
  first_name: string;
  last_name: string;
  phone: string;
  avatar_url: string;
  order_count: number;
  total_spent: number;
  created_at: string;
}

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  // Actions
  const [targetUser, setTargetUser] = useState<UserItem | null>(null);
  const [actionType, setActionType] = useState<'role' | 'status' | null>(null);
  const [newRoleValue, setNewRoleValue] = useState<UserRole>('customer');
  const [newStatusValue, setNewStatusValue] = useState<UserStatus>('active');

  const { success, error: showError } = useToast();
  const { user: currentUser } = useAuth();

  const fetchUsers = async (page = 1) => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
      });
      if (roleFilter !== 'all') params.set('role', roleFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/admin/users?${params.toString()}`);
      if (res.data.success) {
        setUsers(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, [roleFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const handleToggleRole = (user: UserItem) => {
    const nextRole: UserRole = user.role === 'admin' ? 'customer' : 'admin';
    setTargetUser(user);
    setActionType('role');
    setNewRoleValue(nextRole);
  };

  const handleToggleStatus = (user: UserItem) => {
    const nextStatus: UserStatus = user.status === 'active' ? 'disabled' : 'active';
    setTargetUser(user);
    setActionType('status');
    setNewStatusValue(nextStatus);
  };

  const confirmAction = async () => {
    if (!targetUser || !actionType) return;
    try {
      if (actionType === 'role') {
        await api.put(`/admin/users/${targetUser.id}/role`, { role: newRoleValue });
        success(`User role changed to ${newRoleValue}`, 'Role Updated');
      } else if (actionType === 'status') {
        await api.put(`/admin/users/${targetUser.id}/status`, { status: newStatusValue });
        success(`User account is now ${newStatusValue}`, 'Status Updated');
      }
      setTargetUser(null);
      setActionType(null);
      fetchUsers(pagination.page);
    } catch (err: any) {
      showError(err.message || 'Action failed', 'Error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">User Management & Permissions</h1>
        <p className="text-xs text-slate-500 mt-0.5">Control roles, authorization privileges, and account activity</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search email, name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-primary-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="admin">Administrators</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Total Spent</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center overflow-hidden shrink-0">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} alt={u.first_name} className="w-full h-full object-cover" />
                        ) : (
                          u.first_name?.charAt(0) || 'U'
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{u.first_name} {u.last_name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                    {u.phone || '—'}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-700">
                    {u.order_count} orders
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    ${u.total_spent.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={u.role === 'admin' ? 'warning' : 'default'}>
                      {u.role.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    {u.status === 'active' ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    ) : (
                      <span className="text-rose-500 font-bold flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Disabled
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleRole(u)}
                        disabled={u.id === currentUser?.id}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 disabled:opacity-40 transition-colors"
                        title="Toggle role"
                      >
                        {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                      </button>
                      <button
                        onClick={() => handleToggleStatus(u)}
                        disabled={u.id === currentUser?.id}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                          u.status === 'active'
                            ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                            : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title="Toggle account status"
                      >
                        {u.status === 'active' ? 'Disable' : 'Enable'}
                      </button>
                    </div>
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
            onPageChange={(page) => fetchUsers(page)}
          />
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={targetUser !== null}
        onClose={() => {
          setTargetUser(null);
          setActionType(null);
        }}
        onConfirm={confirmAction}
        title={
          actionType === 'role'
            ? `Change Role to ${newRoleValue?.toUpperCase()}?`
            : `${newStatusValue === 'disabled' ? 'Disable' : 'Enable'} Account?`
        }
        message={
          actionType === 'role'
            ? `Are you sure you want to change permissions for "${targetUser?.email}" to ${newRoleValue}?`
            : `Are you sure you want to change "${targetUser?.email}" status to ${newStatusValue}?`
        }
        confirmText="Confirm Change"
        variant={newStatusValue === 'disabled' || newRoleValue === 'customer' ? 'danger' : 'primary'}
      />
    </div>
  );
};
