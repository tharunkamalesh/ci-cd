import React, { useState, useEffect } from 'react';
import { Star, ShieldCheck, MessageSquarePlus, User as UserIcon } from 'lucide-react';
import { Review, ReviewStats } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/client';

export interface ProductReviewsProps {
  productId: number;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const { user, isAuthenticated } = useAuth();
  const { success, error: showError } = useToast();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>({ average: 0, count: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } });
  const [canReview, setCanReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Review submission modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchReviews = async () => {
    try {
      setIsLoading(true);
      const res = await api.get(`/reviews/products/${productId}`);
      if (res.data.success && res.data.data) {
        setReviews(res.data.data.reviews || []);
        setStats(res.data.data.stats || { average: 0, count: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } });
        setCanReview(res.data.data.userStatus?.canReview || false);
        setHasReviewed(res.data.data.userStatus?.hasReviewed || false);
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId, isAuthenticated]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) {
      showError('Please write your review thoughts before submitting.', 'Validation Error');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post(`/reviews/products/${productId}`, {
        rating: ratingInput,
        comment: commentInput.trim(),
      });
      if (res.data.success) {
        success('Thank you! Your verified review has been published.', 'Review Published');
        setIsModalOpen(false);
        setCommentInput('');
        fetchReviews();
      }
    } catch (err: any) {
      showError(err.message || 'Failed to submit review', 'Submission Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-10 shadow-soft space-y-8">
      {/* Review Header & Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-100">
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center justify-center p-5 bg-slate-50 rounded-2xl border border-slate-100 min-w-[120px]">
            <span className="text-4xl font-black text-slate-900 leading-none">
              {stats.average > 0 ? stats.average.toFixed(1) : '0.0'}
            </span>
            <div className="mt-2">
              <RatingStars rating={stats.average} size="sm" />
            </div>
            <span className="text-[11px] text-slate-500 mt-1 font-medium">
              Based on {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          {/* Breakdown bars */}
          <div className="flex-1 space-y-1.5 min-w-[200px]">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats.breakdown[star] || 0;
              const percentage = stats.count > 0 ? (count / stats.count) * 100 : 0;

              return (
                <div key={star} className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="w-6 font-bold text-[11px]">{star}★</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-[11px] text-slate-400 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action button */}
        <div className="flex flex-col gap-2 items-start md:items-end">
          {isAuthenticated ? (
            canReview || user?.role === 'admin' ? (
              <Button
                variant="primary"
                size="md"
                leftIcon={<MessageSquarePlus className="w-4 h-4" />}
                onClick={() => setIsModalOpen(true)}
              >
                {hasReviewed ? 'Update Your Review' : 'Write a Verified Review'}
              </Button>
            ) : (
              <div className="text-xs text-slate-500 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
                <span className="font-semibold text-slate-700">Verified buyers only:</span> Purchase this item to leave a review.
              </div>
            )
          ) : (
            <div className="text-xs text-slate-500 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
              Please <a href="/login" className="text-primary-600 font-bold hover:underline">sign in</a> to leave a verified review.
            </div>
          )}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        <h4 className="text-sm font-bold text-slate-900">
          Customer Feedback ({reviews.length})
        </h4>

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-20 bg-slate-100 rounded-2xl" />
            <div className="h-20 bg-slate-100 rounded-2xl" />
          </div>
        ) : reviews.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No customer reviews yet. Be the first verified buyer to share your experience!
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-5 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs overflow-hidden">
                      {rev.avatar_url ? (
                        <img src={rev.avatar_url} alt={rev.first_name} className="w-full h-full object-cover" />
                      ) : (
                        rev.first_name?.charAt(0) || <UserIcon className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {rev.first_name} {rev.last_name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Buyer
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(rev.created_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  <RatingStars rating={rev.rating} size="sm" />
                </div>

                <p className="text-xs text-slate-700 leading-relaxed pl-11">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Write Review Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Share Your Product Experience"
        description="Your honest review helps other shoppers make informed decisions."
      >
        <form onSubmit={handleSubmitReview} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Overall Rating
            </label>
            <RatingStars
              rating={ratingInput}
              size="lg"
              interactive
              onChange={(val) => setRatingInput(val)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Review Details
            </label>
            <textarea
              rows={4}
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="What did you love about this product? How did it perform in your daily routine?"
              className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 placeholder:text-slate-400"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
