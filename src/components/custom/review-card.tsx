'use client';

import { Review } from '@/lib/types';
import { Star, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const rating = parseInt(review.review_star_rating);

  return (
    <div className="bg-[#1A1A1A] rounded-xl p-6 border border-[#2A2A2A] hover:border-[#FFA500]/50 transition-all duration-300 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={review.review_author_avatar}
            alt={review.review_author}
            className="w-10 h-10 rounded-full bg-[#2A2A2A]"
          />
          <div>
            <h4 className="text-white font-medium">{review.review_author}</h4>
            <div className="flex items-center gap-1 mt-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-3.5 h-3.5",
                    i < rating
                      ? "fill-[#FFA500] text-[#FFA500]"
                      : "text-[#3A3A3A]"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
        <a
          href={review.review_link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#FFA500] hover:text-[#FF8C00] transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* Review Title */}
      <h5 className="text-white font-semibold text-lg">
        {review.review_title}
      </h5>

      {/* Review Comment */}
      <p className="text-gray-400 text-sm leading-relaxed">
        {review.review_comment}
      </p>
    </div>
  );
}
