import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  Lock,
  MapPin,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/client';
import { Address } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Badge } from '../../components/common/Badge';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, refreshUser } = useAuth();
  const { success, error: showError } = useToast();

  // Profile Form state
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Address Manager state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addrFullName, setAddrFullName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrZip, setAddrZip] = useState('');
  const [addrCountry, setAddrCountry] = useState('United States');
  const [addrIsDefault, setAddrIsDefault] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [deletingAddressId, setDeletingAddressId] = useState<number | null>(null);

  const fetchAddresses = async () => {
    try {
      const res = await api.get('/users/addresses');
      if (res.data.success && res.data.data) {
        setAddresses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load addresses:', err);
    }
  };

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setPhone(user.phone || '');
      setAvatarUrl(user.avatarUrl || '');
    }
    fetchAddresses();
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    await updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      avatarUrl: avatarUrl.trim(),
    });
    setIsUpdatingProfile(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showError('New passwords do not match.', 'Validation Error');
      return;
    }
    if (newPassword.length < 6) {
      showError('New password must be at least 6 characters.', 'Validation Error');
      return;
    }

    try {
      setIsChangingPassword(true);
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      if (res.data.success) {
        success('Password updated successfully!', 'Security Updated');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      showError(err.message || 'Failed to change password', 'Error');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const openAddressModal = (addr?: Address) => {
    if (addr) {
      setEditingAddress(addr);
      setAddrFullName(addr.full_name);
      setAddrPhone(addr.phone);
      setAddrStreet(addr.street_address);
      setAddrCity(addr.city);
      setAddrState(addr.state);
      setAddrZip(addr.postal_code);
      setAddrCountry(addr.country);
      setAddrIsDefault(addr.is_default);
    } else {
      setEditingAddress(null);
      setAddrFullName(user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '');
      setAddrPhone(user?.phone || '');
      setAddrStreet('');
      setAddrCity('');
      setAddrState('');
      setAddrZip('');
      setAddrCountry('United States');
      setAddrIsDefault(addresses.length === 0);
    }
    setIsAddressModalOpen(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingAddress(true);
      const payload = {
        fullName: addrFullName.trim(),
        phone: addrPhone.trim(),
        streetAddress: addrStreet.trim(),
        city: addrCity.trim(),
        state: addrState.trim(),
        postalCode: addrZip.trim(),
        country: addrCountry.trim(),
        isDefault: addrIsDefault,
      };

      if (editingAddress) {
        await api.put(`/users/addresses/${editingAddress.id}`, payload);
        success('Address updated successfully', 'Saved');
      } else {
        await api.post('/users/addresses', payload);
        success('Address added successfully', 'Saved');
      }
      setIsAddressModalOpen(false);
      fetchAddresses();
    } catch (err: any) {
      showError(err.message || 'Failed to save address', 'Error');
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleDeleteAddress = async () => {
    if (!deletingAddressId) return;
    try {
      await api.delete(`/users/addresses/${deletingAddressId}`);
      success('Address removed', 'Deleted');
      setDeletingAddressId(null);
      fetchAddresses();
    } catch (err: any) {
      showError(err.message || 'Failed to delete address', 'Error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-200">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-600 text-white font-black text-xl flex items-center justify-center shadow-md overflow-hidden">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.firstName} className="w-full h-full object-cover" />
            ) : (
              user?.firstName?.charAt(0) || 'U'
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {user?.firstName} {user?.lastName}
              </h1>
              <Badge variant={user?.role === 'admin' ? 'warning' : 'info'}>
                {user?.role?.toUpperCase()}
              </Badge>
            </div>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Personal Information & Password Change */}
        <div className="lg:col-span-6 space-y-8">
          {/* Profile Edit Form */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <UserIcon className="w-4 h-4 text-primary-600" />
              <h3 className="text-sm font-bold text-slate-900">Profile Details</h3>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
                <Input
                  label="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>

              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
              />

              <Input
                label="Avatar Image URL"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
              />

              <Button
                type="submit"
                size="sm"
                variant="primary"
                isLoading={isUpdatingProfile}
                className="w-full"
              >
                Save Profile Changes
              </Button>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <Lock className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">Change Password</h3>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />

              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
              />

              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
              />

              <Button
                type="submit"
                size="sm"
                variant="secondary"
                isLoading={isChangingPassword}
                className="w-full"
              >
                Update Password
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Saved Shipping Addresses */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-soft space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Saved Addresses</h3>
            </div>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => openAddressModal()}
            >
              Add Address
            </Button>
          </div>

          {addresses.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">
              No saved addresses found. Add an address for rapid 1-click checkout.
            </p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-start justify-between gap-4"
                >
                  <div className="text-xs text-slate-700 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{addr.full_name}</span>
                      {addr.is_default && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <p>{addr.street_address}</p>
                    <p>{addr.city}, {addr.state} {addr.postal_code}</p>
                    <p className="text-slate-500 font-mono text-[11px]">{addr.phone}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openAddressModal(addr)}
                      className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-white rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletingAddressId(addr.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Address Modal */}
      <Modal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        title={editingAddress ? 'Edit Address' : 'Add New Shipping Address'}
      >
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Full Name"
              value={addrFullName}
              onChange={(e) => setAddrFullName(e.target.value)}
              required
            />
            <Input
              label="Phone"
              value={addrPhone}
              onChange={(e) => setAddrPhone(e.target.value)}
              required
            />
          </div>

          <Input
            label="Street Address"
            value={addrStreet}
            onChange={(e) => setAddrStreet(e.target.value)}
            required
          />

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="City"
              value={addrCity}
              onChange={(e) => setAddrCity(e.target.value)}
              required
            />
            <Input
              label="State"
              value={addrState}
              onChange={(e) => setAddrState(e.target.value)}
              required
            />
            <Input
              label="Postal Code"
              value={addrZip}
              onChange={(e) => setAddrZip(e.target.value)}
              required
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={addrIsDefault}
              onChange={(e) => setAddrIsDefault(e.target.checked)}
              className="w-4 h-4 rounded text-primary-600 border-slate-300"
            />
            <span>Set as default shipping address</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsAddressModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={isSavingAddress}>
              Save Address
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Address Confirm Dialog */}
      <ConfirmDialog
        isOpen={deletingAddressId !== null}
        onClose={() => setDeletingAddressId(null)}
        onConfirm={handleDeleteAddress}
        title="Delete Address?"
        message="Are you sure you want to remove this saved shipping address?"
        confirmText="Delete"
      />
    </div>
  );
};
