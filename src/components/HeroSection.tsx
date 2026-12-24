import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Star, ShoppingBag } from 'lucide-react';
import { GOOGLE_STATS, STUDIO_IMAGES } from '../data/defaults';
import { LiveHoursStatus } from '../lib/hours';
import { StoreSettings } from '../types';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  settings: StoreSettings;
  hoursStatus: LiveHoursStatus;
  onExploreMenu: () => void;
  onOrderNow: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  hoursStatus,
  onExploreMenu,
  onOrderNow,
}) => {
  return (
    <section
      id="home"
      className="relative bg-[#171717] text-[#FFF8EF] pt-16 overflow-x-clip"
    >
      {/* Background photograph with measured dark scrim for 4.5:1+ contrast */}
      <div className="relative min-h-[600px] lg:min-h-[660px] flex items-center">
        <div className="absolute inset-0">
          <SafeImage
            src={STUDIO_IMAGES.heroFeast}
            alt="Steaming Hakka noodles, Chilli Chicken, crispy kathi rolls, burnt garlic fried rice and chicken lollipop spread at Laal's Kitchen"
            loading="eager"
            className="w-full h-full object-cover object-center lg:object-right opacity-85"
            fallbackTitle="Laal's Kitchen"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#171717] via-[#171717]/88 to-[#171717]/35"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#171717] via-transparent to-[#171717]/40"
            aria-hidden="true"
          />
        </div>

        {/* Subtle floating culinary accent silhouettes */}
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -8, 0], rotate: [-6, -2, -6] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden xl:block absolute right-14 top-16 pointer-events-none opacity-25"
        >
          <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
            <path
              d="M44 10C48 16 46 28 38 38C30 48 18 54 10 52C14 44 20 34 28 24C34 16 40 12 44 10Z"
              stroke="#FFC857"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M44 10C48 6 52 6 54 8" stroke="#F47B20" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 w-full">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm font-medium text-[#FFC857] mb-4 tracking-wide"
            >
              {settings.hindiName} · Teliarganj, Prayagraj
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold text-[#FFF8EF] tracking-tight leading-[1.06] mb-5"
              style={{ fontSize: 'clamp(2.45rem, 5vw, 4.15rem)', textWrap: 'balance' }}
            >
              {settings.heroHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-[#FFF8EF]/82 leading-relaxed max-w-xl mb-8"
            >
              {settings.heroSubheading}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3.5"
            >
              <button
                onClick={onOrderNow}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] active:scale-[0.98] text-[#FFF8EF] text-sm sm:text-base font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Order Now</span>
              </button>
              <button
                onClick={onExploreMenu}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-[#FFF8EF]/35 hover:border-[#FFC857] hover:bg-[#FFF8EF]/8 text-[#FFF8EF] text-sm sm:text-base font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </motion.div>

            {/* Unboxed verified social proof line */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.34 }}
              className="mt-9 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#FFF8EF]/80"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFC857] tabular-nums">
                <Star className="w-4 h-4 fill-[#FFC857] text-[#FFC857]" />
                {GOOGLE_STATS.rating}/5 Google Rating
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="tabular-nums">{GOOGLE_STATS.reviewCount} Google Reviews</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>{GOOGLE_STATS.priceRange}</span>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Full-width verified info strip directly beneath hero split */}
      <div className="bg-[#FFF8EF] text-[#241A15] border-b border-[#241A15]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#B51F24] shrink-0" />
            <div>
              <span className={`font-semibold ${hoursStatus.isOpen ? 'text-[#1E6B3A]' : 'text-[#B51F24]'}`}>
                {hoursStatus.statusText}
              </span>
              <span className="text-[#5C4E46]"> · {hoursStatus.detailText}</span>
            </div>
          </div>
          <div className="text-[#4A3E37] sm:border-l sm:border-[#241A15]/10 sm:pl-4">
            <span className="font-semibold text-[#171717]">Hours:</span> Tue–Sun, 7 PM – 3 AM · Mon Closed
          </div>
          <div className="text-[#4A3E37] lg:border-l lg:border-[#241A15]/10 lg:pl-4">
            <span className="font-semibold text-[#171717]">Services:</span> Kerbside Pickup · No-contact Delivery
          </div>
          <div className="text-[#4A3E37] sm:border-l sm:border-[#241A15]/10 sm:pl-4 tabular-nums">
            <span className="font-semibold text-[#171717]">Call:</span>{' '}
            <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="text-[#B51F24] hover:underline font-medium">
              {settings.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
