import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { formatINR } from '../lib/validation';

interface MobileOrderBarProps {
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
}

export const MobileOrderBar: React.FC<MobileOrderBarProps> = ({
  cartCount,
  cartTotal,
  onOpenCart,
}) => {
  return (
    <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-[#171717] border-t border-white/10 px-4 py-2.5">
      <button
        type="button"
        onClick={onOpenCart}
        className="w-full h-11 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] active:scale-[0.99] text-[#FFF8EF] px-4 flex items-center justify-between text-sm font-semibold transition-all cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <ShoppingBag className="w-4 h-4" />
          <span>{cartCount > 0 ? `${cartCount} ${cartCount === 1 ? 'item' : 'items'} in cart` : 'Order Now'}</span>
        </span>
        <span className="tabular-nums">
          {cartCount > 0 ? `${formatINR(cartTotal)} · View Cart` : 'View Order'}
        </span>
      </button>
    </div>
  );
};
