import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { MotionConfig } from 'framer-motion';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_MENU_ITEMS,
  DEFAULT_STORE_SETTINGS,
} from './data/defaults';
import { auth, testConnection } from './lib/firebase';
import { fetchStorefrontData } from './lib/firestoreService';
import { getPrayagrajHoursStatus } from './lib/hours';
import { CartItem, Category, GalleryItem, MenuItem, StoreSettings } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CategoriesSection } from './components/CategoriesSection';
import { MenuSection } from './components/MenuSection';
import { AboutSection } from './components/AboutSection';
import { ReviewsSection } from './components/ReviewsSection';
import { GallerySection } from './components/GallerySection';
import { LocationHoursSection } from './components/LocationHoursSection';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { MobileOrderBar } from './components/MobileOrderBar';
import { AdminDashboard } from './components/AdminDashboard';

const CART_STORAGE_KEY = 'laals_kitchen_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<'storefront' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'storefront'
  );
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEFAULT_MENU_ITEMS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [usingDefaults, setUsingDefaults] = useState(true);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Tick every minute so Open Now / Closed accurately flips across 7 PM and 3 AM IST
  const [clockTick, setClockTick] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setClockTick(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const hoursStatus = useMemo(
    () => getPrayagrajHoursStatus(settings.hours, new Date(clockTick)),
    [settings.hours, clockTick]
  );

  const refreshStorefront = useCallback(async () => {
    const data = await fetchStorefrontData();
    setCategories(data.categories);
    setMenuItems(data.menuItems);
    setGallery(data.gallery);
    setSettings(data.settings);
    setUsingDefaults(data.usingDefaults);
  }, []);

  useEffect(() => {
    testConnection();
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#admin') setActiveView('admin');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cart]
  );

  const handleAddToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) =>
          e.item.id === item.id ? { ...e, quantity: Math.min(20, e.quantity + 1) } : e
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) =>
          e.item.id === itemId ? { ...e, quantity: e.quantity + delta } : e
        )
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prev) => prev.filter((e) => e.item.id !== itemId));
  };

  const handleClearCart = () => setCart([]);

  const handleSelectCategoryAndScroll = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    const el = document.querySelector('#menu');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavigateAdmin = () => {
    setActiveView('admin');
    window.location.hash = 'admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateHome = () => {
    setActiveView('storefront');
    if (window.location.hash === '#admin') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-[#FFF8EF] text-[#241A15] overflow-x-clip">
          <Navbar
            cartCount={cartCount}
            onOpenCart={() => setCartOpen(true)}
            onNavigateAdmin={handleNavigateAdmin}
            activeView={activeView}
            onNavigateHome={handleNavigateHome}
          />

          <main className="flex-1">
            {activeView === 'admin' ? (
              <AdminDashboard
                user={user}
                authReady={authReady}
                categories={categories}
                menuItems={menuItems}
                gallery={gallery}
                settings={settings}
                usingDefaults={usingDefaults}
                onRefreshStorefront={refreshStorefront}
                onBackToSite={handleNavigateHome}
              />
            ) : (
              <>
                <HeroSection
                  settings={settings}
                  hoursStatus={hoursStatus}
                  onExploreMenu={() =>
                    document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  onOrderNow={() => setCartOpen(true)}
                />
                <CategoriesSection
                  categories={categories}
                  onSelectCategory={handleSelectCategoryAndScroll}
                />
                <MenuSection
                  categories={categories}
                  menuItems={menuItems}
                  selectedCategoryId={selectedCategoryId}
                  onSelectCategory={setSelectedCategoryId}
                  cart={cart}
                  onAddToCart={handleAddToCart}
                  onUpdateQty={handleUpdateQty}
                />
                <AboutSection settings={settings} />
                <ReviewsSection settings={settings} />
                <GallerySection items={gallery} />
                <LocationHoursSection settings={settings} hoursStatus={hoursStatus} />
              </>
            )}
          </main>

          {activeView === 'storefront' && (
            <>
              <Footer settings={settings} onNavigateAdmin={handleNavigateAdmin} />
              <MobileOrderBar
                cartCount={cartCount}
                cartTotal={cartTotal}
                onOpenCart={() => setCartOpen(true)}
              />
            </>
          )}

          <CartDrawer
            open={cartOpen}
            onClose={() => setCartOpen(false)}
            cart={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            settings={settings}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
