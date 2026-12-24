import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CupSoda,
  Flame,
  Package,
  Star,
  Sun,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { Category } from '../types';
import { SafeImage } from './SafeImage';

interface CategoriesSectionProps {
  categories: Category[];
  onSelectCategory: (categoryId: string) => void;
}

function getCategoryIcon(iconKey?: string) {
  switch (iconKey) {
    case 'flame':
      return Flame;
    case 'zap':
      return Zap;
    case 'star':
      return Star;
    case 'sun':
      return Sun;
    case 'cup':
      return CupSoda;
    case 'package':
      return Package;
    default:
      return UtensilsCrossed;
  }
}

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  categories,
  onSelectCategory,
}) => {
  const activeCategories = categories.filter((c) => c.active);

  return (
    <section id="categories" className="py-16 sm:py-22 bg-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-medium text-[#B51F24] mb-1.5">Browse by craving</p>
            <h2
              className="font-display font-bold text-[#171717] tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)' }}
            >
              Our Popular Categories
            </h2>
          </div>
          <p className="text-sm text-[#5C4E46] max-w-md">
            From high-flame Chinese bowls and crispy rolls to breakfast staples and combos.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {activeCategories.map((cat, idx) => {
            const Icon = getCategoryIcon(cat.iconKey);
            const hasPhoto = Boolean(cat.imageUrl);

            return (
              <motion.button
                key={cat.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(idx * 0.04, 0.28),
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => onSelectCategory(cat.id)}
                className="group relative text-left rounded-xl overflow-hidden bg-[#171717] aspect-[4/3] w-full focus-visible:ring-2 focus-visible:ring-[#B51F24] cursor-pointer transition-transform duration-200 hover:-translate-y-1"
              >
                {hasPhoto ? (
                  <>
                    <SafeImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      fallbackTitle={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#171717]/92 via-[#171717]/35 to-transparent"
                      aria-hidden="true"
                    />
                  </>
                ) : (
                  <div
                    className={`absolute inset-0 p-5 flex flex-col justify-between ${
                      idx % 2 === 0
                        ? 'bg-gradient-to-br from-[#7B1317] via-[#4F1013] to-[#171717]'
                        : 'bg-gradient-to-br from-[#2B201A] via-[#1E1917] to-[#171717]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-lg bg-[#FFC857]/15 text-[#FFC857] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#FFF8EF] leading-tight">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="text-xs text-[#FFF8EF]/78 mt-1 line-clamp-1">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFC857] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
