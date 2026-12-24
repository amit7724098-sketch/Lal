import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Star } from 'lucide-react';
import { GOOGLE_STATS, VERIFIED_REVIEW_HIGHLIGHTS } from '../data/defaults';
import { StoreSettings } from '../types';

interface ReviewsSectionProps {
  settings: StoreSettings;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ settings }) => {
  const reviewsUrl =
    settings.googleReviewsUrl ||
    'https://www.google.com/maps/search/?api=1&query=GV29%2B77+Prayagraj%2C+Uttar+Pradesh';

  return (
    <section id="reviews" className="py-16 sm:py-22 bg-[#171717] text-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-white/12">
          <div>
            <p className="text-sm font-medium text-[#FFC857] mb-1.5">Google feedback summary</p>
            <h2
              className="font-display font-bold text-[#FFF8EF] tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)' }}
            >
              Loved by Prayagraj Foodies
            </h2>
            <p className="text-sm text-[#FFF8EF]/70 mt-2 max-w-xl">
              Summary of recurring themes from verified customer feedback highlights — visit Google to read individual customer reviews directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="font-display text-4xl font-bold text-[#FFC857] tabular-nums leading-none">
                {GOOGLE_STATS.rating}
              </span>
              <div>
                <div className="flex items-center gap-0.5 text-[#FFC857]" aria-label="4.7 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${n <= 5 ? 'fill-[#FFC857]' : ''}`}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#FFF8EF]/75 mt-1 tabular-nums">
                  {GOOGLE_STATS.reviewCount} Google Reviews
                </p>
              </div>
            </div>

            <a
              href={reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FFF8EF] hover:bg-[#FFC857] text-[#171717] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Google Reviews</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {VERIFIED_REVIEW_HIGHLIGHTS.map((highlight, idx) => (
            <motion.div
              key={highlight.topic}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
              className="bg-[#22201E] border border-white/10 rounded-xl p-6"
            >
              <p className="text-xs font-medium text-[#FFC857] mb-2">Customer Highlight</p>
              <h3 className="font-display text-lg font-bold text-[#FFF8EF] mb-2">
                {highlight.topic}
              </h3>
              <p className="text-sm text-[#FFF8EF]/78 leading-relaxed">
                {highlight.summary}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
