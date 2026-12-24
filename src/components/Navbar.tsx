import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigateAdmin: () => void;
  activeView: 'storefront' | 'admin';
  onNavigateHome: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Our Menu', href: '#menu' },
  { label: 'About Us', href: '#about' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  onNavigateAdmin,
  activeView,
  onNavigateHome,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (activeView === 'admin') {
      e.preventDefault();
      onNavigateHome();
      setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
          scrolled || activeView === 'admin'
            ? 'bg-[#FFF8EF]/95 backdrop-blur-md border-b border-[#241A15]/10'
            : 'bg-[#171717]/80 backdrop-blur-sm border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onNavigateHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="whitespace-nowrap shrink-0 focus-visible:rounded-lg"
            aria-label="Laal's Kitchen Home"
          >
            <BrandLogo variant={scrolled || activeView === 'admin' ? 'dark' : 'light'} />
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className={`hidden lg:flex items-center gap-6 text-sm font-medium ${
              scrolled || activeView === 'admin' ? 'text-[#4A3E37]' : 'text-[#FFF8EF]/85'
            }`}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#B51F24] after:transition-all hover:after:w-full ${
                  scrolled || activeView === 'admin' ? 'hover:text-[#171717]' : 'hover:text-white'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary Action (Order Now + cart indicator) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] active:scale-[0.98] text-[#FFF8EF] text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Order Now (${cartCount} items in cart)`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Order Now</span>
              {cartCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded bg-[#FFC857] text-[#171717] text-xs font-bold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg transition-colors cursor-pointer ${
                scrolled || activeView === 'admin'
                  ? 'text-[#171717] hover:bg-[#241A15]/8'
                  : 'text-[#FFF8EF] hover:bg-white/10'
              }`}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile animated slide-down menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-30 bg-[#171717]/60 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.nav
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile Navigation"
              className="mt-16 bg-[#FFF8EF] border-b border-[#241A15]/10 px-6 py-6 shadow-xl"
            >
              <div className="flex flex-col divide-y divide-[#241A15]/8">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className="py-3.5 text-base font-display font-semibold text-[#171717] hover:text-[#B51F24] transition-colors flex items-center justify-between"
                  >
                    <span>{link.label}</span>
                  </a>
                ))}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigateAdmin();
                  }}
                  className="pt-4 text-left text-sm font-medium text-[#5C4E46] hover:text-[#B51F24] transition-colors cursor-pointer"
                >
                  Admin Dashboard
                </button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
