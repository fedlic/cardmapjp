'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface ReviewFormProps {
  shopId: string;
  userId: string;
}

export default function ReviewForm({ shopId, userId }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { setError('Please select a rating'); return; }
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { error: insertError } = await supabase.from('reviews').insert({
      shop_id: shopId, user_id: userId, rating,
      comment_en: comment.trim() || null,
      visited_at: new Date().toISOString().split('T')[0],
    });

    setSubmitting(false);
    if (insertError) {
      setError(insertError.message.includes('policy') ? 'Your account has been restricted.' : insertError.message);
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-[24px] bg-[#DCFCE7] border border-[#BBF7D0] p-5 text-center">
        <p className="text-[14px] font-extrabold text-[#15803D]">Thanks for your review!</p>
      </div>
    );
  }

  const displayRating = hoveredRating || rating;

  return (
    <form onSubmit={handleSubmit} className="rounded-[24px] border border-[#EEEEE8] bg-white p-5 space-y-3 shadow-[0_4px_16px_rgba(16,16,20,0.05)]">
      <h3 className="text-[16px] font-extrabold text-[#101014]">Leave a Review</h3>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} type="button" onClick={() => setRating(star)}
            onMouseEnter={() => setHoveredRating(star)} onMouseLeave={() => setHoveredRating(0)}
            className="flex size-11 items-center justify-center text-[28px] transition-colors">
            <span className={star <= displayRating ? 'text-[#FFB800]' : 'text-[#E6E6E0]'}>&#9733;</span>
          </button>
        ))}
        {rating > 0 && <span className="ml-1 rounded-full bg-[#FFF3D1] px-2.5 py-0.5 text-[12px] font-extrabold text-[#8A6100]">{rating}/5</span>}
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience (optional)" rows={3}
        className="w-full rounded-[16px] border border-[#E6E6E0] bg-[#FAFAF7] px-4 py-3 text-[14px] resize-none focus:outline-none focus:ring-2 focus:ring-[#E3350D]/30 focus:border-[#E3350D]" />
      {error && <p className="text-[12px] font-semibold text-red-600">{error}</p>}
      <button type="submit" disabled={submitting || rating === 0}
        className="min-h-12 w-full rounded-full bg-[#E3350D] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#c42d0b] disabled:opacity-50 sm:w-auto">
        {submitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}
