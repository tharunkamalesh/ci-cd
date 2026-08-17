import React, { useState, useEffect } from 'react';
import {
  Star,
  Search,
  Trash2,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import api from '../../api/client';
import { Review, Pagination as PaginationType } from '../../types';
import { RatingStars } from '../../components/common/RatingStars';
import { Pagination } from '../../components/common/Pagination';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { Link } from 'react-router-dom';

export const AdminReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deletingReviewId, setDeletingReviewId] = useState<number | null>(null);

  const { success, error: showError } = useToast();

  const fetchReviews = async (page = 1) => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
      });
      if (ratingFilter) params.set('rating', ratingFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await api.get(`/admin/reviews?${params.toString()}`);
      if (res.data.success) {
        setReviews(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews(1);
  }, [ratingFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReviews(1);
  };

  const handleDeleteReview = async () => {
    if (!deletingReviewId) return;
    try {
      await api.delete(`/reviews/${deletingReviewId}`);
      success('Review deleted and product rating recalculated.', 'Deleted');
      setDeletingReviewId(null);
      fetchReviews(pagination.page);
    } catch (err: any) {
      showError(err.message || 'Failed to delete review', 'Error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">Customer Reviews Moderation</h1>
        <p className="text-xs text-slate-500 mt-0.5">Audit verified reviews, feedback, and remove inappropriate content</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search review text or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-primary-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Rating</th>
                <th className="py-3.5 px-4">Review Text</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900 max-w-[160px]">
                    <Link
                      to={`/product/${r.product_slug}`}
                      className="hover:text-primary-600 line-clamp-1 flex items-center gap-1"
                    >
                      <span>{r.product_name}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                    </Link>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-800">{r.first_name} {r.last_name}</p>
                    <p className="text-[10px] text-slate-400">{r.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <RatingStars rating={r.rating} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-sm">
                    <p className="line-clamp-2">{r.comment}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setDeletingReviewId(r.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
            onPageChange={(page) => fetchReviews(page)}
          />
        </div>
      </div>

      {/* Delete Review Confirm Dialog */}
      <ConfirmDialog
        isOpen={deletingReviewId !== null}
        onClose={() => setDeletingReviewId(null)}
        onConfirm={handleDeleteReview}
        title="Delete Review?"
        message="Are you sure you want to delete this customer review? The product's overall rating score will be recalculated automatically."
        confirmText="Delete Review"
      />
    </div>
  );
};
