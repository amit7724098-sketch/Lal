import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { CartItem, Category, MenuItem } from '../types';
import { formatINR } from '../lib/validation';
import { SafeImage } from './SafeImage';

interface MenuSectionProps {
  categories: Category[];
  menuItems: MenuItem[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  cart: CartItem[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
}

type DietFilter = 'all' | 'veg' | 'nonveg';

const VegIndicator: React.FC<{ isVeg: boolean }> = ({ isVeg }) => (
  <span
    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A3E37] shrink-0"
    title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
  >
    <span
      className={`w-3.5 h-3.5 rounded-[2px] border flex items-center justify-center ${
        isVeg ? 'border-[#1E7E34]' : 'border-[#A62626]'
      }`}
      aria-hidden="true"
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-[#1E7E34]' : 'bg-[#A62626]'}`}
      />
    </span>
    <span>{isVeg ? 'Veg' : 'Non-Veg'}</span>
  </span>
);

export const MenuSection: React.FC<MenuSectionProps> = ({
  categories,
  menuItems,
  selectedCategoryId,
  onSelectCategory,
  cart,
  onAddToCart,
  onUpdateQty,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<DietFilter>('all');

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  );

  const categoryNameMap = useMemo(() => {
    const m = new Map<string, string>();
    categories.forEach((c) => m.set(c.id, c.name));
    return m;
  }, [categories]);

  const cartQtyMap = useMemo(() => {
    const m = new Map<string, number>();
    cart.forEach((entry) => m.set(entry.item.id, entry.quantity));
    return m;
  }, [cart]);

  const hasSampleItems = useMemo(
    () => menuItems.some((item) => item.isSamplePlaceholder),
    [menuItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (selectedCategoryId !== 'all' && item.categoryId !== selectedCategoryId) return false;
      if (dietFilter === 'veg' && !item.isVeg) return false;
      if (dietFilter === 'nonveg' && item.isVeg) return false;
      if (q) {
        const hay = `${item.name} ${item.description || ''} ${categoryNameMap.get(item.categoryId) || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, selectedCategoryId, dietFilter, searchQuery, categoryNameMap]);

  return (
    <section id="menu" className="py-16 sm:py-22 bg-[#F7EDE0] border-y border-[#241A15]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-sm font-medium text-[#B51F24] mb-1.5">Freshly wok-tossed to order</p>
            <h2
              className="font-display font-bold text-[#171717] tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)' }}
            >
              Our Menu &amp; Best Sellers
            </h2>
            {hasSampleItems && (
              <p className="text-xs sm:text-sm text-[#6B5B51] mt-2 max-w-xl">
                Showing editable sample menu items and indicative INR prices. Update dishes, availability and exact prices anytime from the Admin Dashboard.
              </p>
            )}
          </div>

          {/* Search and Diet Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#6B5B51] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                aria-label="Search menu dishes"
                className="w-full h-11 pl-10 pr-9 rounded-lg bg-white border border-[#241A15]/14 text-sm text-[#171717] placeholder:text-[#84756B] focus:border-[#B51F24] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B5B51] hover:text-[#171717] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Dietary preference"
              className="inline-flex p-1 rounded-lg bg-[#EAE0D3] shrink-0"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'veg', label: 'Veg' },
                  { id: 'nonveg', label: 'Non-Veg' },
                ] as { id: DietFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDietFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dietFilter === tab.id
                      ? 'bg-[#171717] text-[#FFF8EF]'
                      : 'text-[#4A3E37] hover:text-[#171717]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2 mb-8">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategoryId === 'all'
                ? 'bg-[#B51F24] text-[#FFF8EF]'
                : 'bg-white text-[#4A3E37] border border-[#241A15]/10 hover:border-[#B51F24]/50 hover:text-[#171717]'
            }`}
          >
            All Items
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategoryId === cat.id
                  ? 'bg-[#B51F24] text-[#FFF8EF]'
                  : 'bg-white text-[#4A3E37] border border-[#241A15]/10 hover:border-[#B51F24]/50 hover:text-[#171717]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#241A15]/10 p-12 text-center">
            <p className="font-display text-lg font-semibold text-[#171717] mb-2">
              No dishes match this filter
            </p>
            <p className="text-sm text-[#5C4E46] mb-5">
              Try clearing your search or choosing another food category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDietFilter('all');
                onSelectCategory('all');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#171717] text-[#FFF8EF] text-sm font-semibold hover:bg-[#2C2825] transition-colors cursor-pointer"
            >
              Show Full Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => {
              const qty = cartQtyMap.get(item.id) || 0;
              const categoryName = categoryNameMap.get(item.categoryId) || 'Kitchen Special';

              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(idx * 0.03, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group bg-white rounded-xl overflow-hidden border border-[#241A15]/10 flex flex-col transition-shadow duration-200 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#1C1614]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      fallbackTitle={item.name}
                      className={`w-full h-full object-cover transition-transform duration-500 ${
                        item.isAvailable ? 'group-hover:scale-105' : 'grayscale opacity-70'
                      }`}
                    />
                    {!item.isAvailable && (
                      <div className="absolute inset-0 bg-[#171717]/60 flex items-center justify-center">
                        <span className="text-sm font-semibold text-[#FFF8EF] tracking-wide">
                          Currently Unavailable
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    {/* Clean unboxed metadata row */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B5B51] mb-2">
                      <span className="truncate">
                        {categoryName}
                        {item.isBestseller && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-[#B51F24] font-semibold">Bestseller</span>
                          </>
                        )}
                      </span>
                      <VegIndicator isVeg={item.isVeg} />
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#171717] leading-snug mb-1.5">
                      {item.name}
                    </h3>

                    {item.description && (
                      <p className="text-sm text-[#5C4E46] leading-relaxed line-clamp-2 mb-4 flex-1">
                        {item.description}
                      </p>
                    )}

                    <div className="pt-4 mt-auto border-t border-[#241A15]/8 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-display text-lg font-bold text-[#171717] tabular-nums leading-none">
                          {formatINR(item.price)}
                        </p>
                        {item.isSamplePlaceholder && (
                          <p className="text-[11px] text-[#84756B] mt-1">Sample price</p>
                        )}
                      </div>

                      {!item.isAvailable ? (
                        <span className="text-xs font-semibold text-[#84756B]">Unavailable</span>
                      ) : qty > 0 ? (
                        <div className="inline-flex items-center rounded-lg bg-[#B51F24] text-[#FFF8EF] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-10 h-10 flex items-center justify-center hover:bg-[#8E161A] transition-colors cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="min-w-[28px] text-center text-sm font-bold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-10 h-10 flex items-center justify-center hover:bg-[#8E161A] transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddToCart(item)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#171717] hover:bg-[#B51F24] active:scale-[0.98] text-[#FFF8EF] text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
