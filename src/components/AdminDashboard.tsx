import React, { useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Database,
  Image as ImageIcon,
  Layers,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  Clock,
  Pencil,
  X,
} from 'lucide-react';
import { STUDIO_IMAGE_OPTIONS } from '../data/defaults';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdminUser,
  deleteCategoryDoc,
  deleteGalleryItemDoc,
  deleteMenuItemDoc,
  deleteOrderDoc,
  fetchOrdersForAdmin,
  saveCategory,
  saveGalleryItem,
  saveMenuItem,
  saveStoreSettings,
  seedInitialCatalog,
  updateOrderStatus,
} from '../lib/firestoreService';
import { ORDERED_DAYS } from '../lib/hours';
import { formatINR, LIMITS, toSlug } from '../lib/validation';
import {
  Category,
  GalleryItem,
  MenuItem,
  OrderRecord,
  OrderStatus,
  SpiceLevel,
  StoreSettings,
} from '../types';
import { SafeImage } from './SafeImage';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  categories: Category[];
  menuItems: MenuItem[];
  gallery: GalleryItem[];
  settings: StoreSettings;
  usingDefaults: boolean;
  onRefreshStorefront: () => Promise<void>;
  onBackToSite: () => void;
}

type AdminTab = 'orders' | 'menu' | 'categories' | 'gallery' | 'settings' | 'hours';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'accepted',
  'preparing',
  'ready',
  'completed',
  'cancelled',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  authReady,
  categories,
  menuItems,
  gallery,
  settings,
  usingDefaults,
  onRefreshStorefront,
  onBackToSite,
}) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Orders state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Menu form state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    categoryId: categories[0]?.id || 'chinese-food',
    price: '120',
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
    isBestseller: false,
    isSamplePlaceholder: false,
    imageUrl: '',
    spiceLevel: 'medium' as SpiceLevel,
    sortOrder: '1',
  });

  // Category form state
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    slug: '',
    description: '',
    imageUrl: '',
    iconKey: 'flame',
    sortOrder: '1',
    active: true,
  });

  // Gallery form state
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [galForm, setGalForm] = useState({
    title: '',
    category: 'Kitchen Highlights',
    imageUrl: '',
    altText: '',
    sortOrder: '1',
  });

  // Settings draft state
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    let mounted = true;
    async function verify() {
      if (!authReady) return;
      if (!user) {
        if (mounted) {
          setIsAdmin(false);
          setCheckingRole(false);
        }
        return;
      }
      setCheckingRole(true);
      const allowed = await checkIsAdminUser(user.uid, user.email, user.emailVerified);
      if (mounted) {
        setIsAdmin(allowed);
        setCheckingRole(false);
      }
    }
    verify();
    return () => {
      mounted = false;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (isAdmin) {
      loadOrders();
    }
  }, [isAdmin]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const list = await fetchOrdersForAdmin();
      setOrders(list);
    } catch (err) {
      console.error(err);
      showToast('err', 'Could not load orders. Verify Firestore rules are deployed.');
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error(err);
      setAuthError('Sign-in was cancelled or blocked. Please try again with your authorized Google account.');
    }
  };

  const handleSeedCatalog = async () => {
    setBusy(true);
    try {
      await seedInitialCatalog();
      await onRefreshStorefront();
      showToast('ok', 'Initial catalog saved to Firestore. You can now edit every item.');
    } catch (err) {
      console.error(err);
      showToast('err', 'Failed to initialize database catalog.');
    } finally {
      setBusy(false);
    }
  };

  // --- Menu Handlers ---
  const resetItemForm = () => {
    setEditingItemId(null);
    setItemForm({
      name: '',
      description: '',
      categoryId: categories[0]?.id || 'chinese-food',
      price: '120',
      isVeg: true,
      isAvailable: true,
      isFeatured: false,
      isBestseller: false,
      isSamplePlaceholder: false,
      imageUrl: '',
      spiceLevel: 'medium',
      sortOrder: String(menuItems.length + 1),
    });
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name.trim()) return;
    setBusy(true);
    try {
      await saveMenuItem(
        {
          name: itemForm.name,
          description: itemForm.description,
          categoryId: itemForm.categoryId,
          price: Number(itemForm.price),
          isVeg: itemForm.isVeg,
          isAvailable: itemForm.isAvailable,
          isFeatured: itemForm.isFeatured,
          isBestseller: itemForm.isBestseller,
          isSamplePlaceholder: itemForm.isSamplePlaceholder,
          imageUrl: itemForm.imageUrl,
          spiceLevel: itemForm.spiceLevel,
          sortOrder: Number(itemForm.sortOrder) || 1,
        },
        editingItemId || undefined
      );
      await onRefreshStorefront();
      resetItemForm();
      showToast('ok', editingItemId ? 'Menu item updated.' : 'New menu item added.');
    } catch (err) {
      console.error(err);
      showToast('err', 'Could not save menu item.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    setBusy(true);
    try {
      await saveMenuItem({ ...item, isAvailable: !item.isAvailable }, item.id);
      await onRefreshStorefront();
      showToast('ok', `${item.name} marked ${!item.isAvailable ? 'available' : 'unavailable'}.`);
    } catch {
      showToast('err', 'Could not update item availability.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    setBusy(true);
    try {
      await deleteMenuItemDoc(id);
      await onRefreshStorefront();
      showToast('ok', 'Menu item deleted.');
    } catch {
      showToast('err', 'Could not delete menu item.');
    } finally {
      setBusy(false);
    }
  };

  // --- Category Handlers ---
  const resetCatForm = () => {
    setEditingCatId(null);
    setCatForm({
      name: '',
      slug: '',
      description: '',
      imageUrl: '',
      iconKey: 'flame',
      sortOrder: String(categories.length + 1),
      active: true,
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    setBusy(true);
    try {
      const slug = catForm.slug.trim() ? toSlug(catForm.slug) : toSlug(catForm.name);
      await saveCategory(
        {
          name: catForm.name,
          slug,
          description: catForm.description,
          imageUrl: catForm.imageUrl,
          iconKey: catForm.iconKey,
          sortOrder: Number(catForm.sortOrder) || 1,
          active: catForm.active,
        },
        editingCatId || undefined
      );
      await onRefreshStorefront();
      resetCatForm();
      showToast('ok', editingCatId ? 'Category updated.' : 'Category created.');
    } catch {
      showToast('err', 'Could not save category.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setBusy(true);
    try {
      await deleteCategoryDoc(id);
      await onRefreshStorefront();
      showToast('ok', 'Category deleted.');
    } catch {
      showToast('err', 'Could not delete category.');
    } finally {
      setBusy(false);
    }
  };

  // --- Gallery Handlers ---
  const resetGalForm = () => {
    setEditingGalId(null);
    setGalForm({
      title: '',
      category: 'Kitchen Highlights',
      imageUrl: '',
      altText: '',
      sortOrder: String(gallery.length + 1),
    });
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galForm.title.trim() || !galForm.imageUrl.trim()) return;
    setBusy(true);
    try {
      await saveGalleryItem(
        {
          title: galForm.title,
          category: galForm.category || 'Kitchen Highlights',
          imageUrl: galForm.imageUrl,
          altText: galForm.altText || galForm.title,
          sortOrder: Number(galForm.sortOrder) || 1,
        },
        editingGalId || undefined
      );
      await onRefreshStorefront();
      resetGalForm();
      showToast('ok', editingGalId ? 'Gallery photo updated.' : 'Gallery photo added.');
    } catch {
      showToast('err', 'Could not save gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    setBusy(true);
    try {
      await deleteGalleryItemDoc(id);
      await onRefreshStorefront();
      showToast('ok', 'Gallery photo deleted.');
    } catch {
      showToast('err', 'Could not delete gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  // --- Settings & Hours Save ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveStoreSettings(settingsDraft);
      await onRefreshStorefront();
      showToast('ok', 'Store settings and hours saved live.');
    } catch {
      showToast('err', 'Could not save settings. Check all required fields.');
    } finally {
      setBusy(false);
    }
  };

  // --- Order status update ---
  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    setBusy(true);
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showToast('ok', `Order updated to ${status}.`);
    } catch {
      showToast('err', 'Could not update order status.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setBusy(true);
    try {
      await deleteOrderDoc(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast('ok', 'Order deleted.');
    } catch {
      showToast('err', 'Could not delete order.');
    } finally {
      setBusy(false);
    }
  };

  // --- Unauthenticated / Unauthorized Gate ---
  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 bg-[#FFF8EF] flex items-center justify-center">
        <p className="text-sm text-[#5C4E46]">Checking administrator access...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 bg-[#FFF8EF] flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl border border-[#241A15]/10 p-8 text-center">
          <div className="w-12 h-12 rounded-lg bg-[#B51F24]/10 text-[#B51F24] flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#171717] mb-2">
            Admin Sign In
          </h1>
          <p className="text-sm text-[#5C4E46] leading-relaxed mb-6">
            Sign in with the authorized Laal&apos;s Kitchen administrator Google account to manage menu items, categories, orders, gallery photos, and store settings.
          </p>
          {authError && (
            <p className="text-xs text-[#B51F24] bg-[#B51F24]/8 rounded-lg p-3 mb-4">{authError}</p>
          )}
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-3 px-5 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] text-[#FFF8EF] text-sm font-semibold transition-colors cursor-pointer mb-3"
          >
            Sign in with Google
          </button>
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full py-2.5 px-4 rounded-lg text-sm font-medium text-[#5C4E46] hover:text-[#171717] transition-colors cursor-pointer"
          >
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 bg-[#FFF8EF] flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl border border-[#241A15]/10 p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#B51F24] mx-auto mb-3" />
          <h1 className="font-display text-xl font-bold text-[#171717] mb-2">Access Restricted</h1>
          <p className="text-sm text-[#5C4E46] leading-relaxed mb-6">
            Signed in as <strong>{user.email}</strong>, which is not authorized as an administrator for Laal&apos;s Kitchen.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full py-2.5 rounded-lg bg-[#171717] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full py-2.5 rounded-lg border border-[#241A15]/15 text-sm font-medium text-[#171717] cursor-pointer"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'menu', label: `Menu (${menuItems.length})`, icon: UtensilsCrossed },
    { id: 'categories', label: `Categories (${categories.length})`, icon: Layers },
    { id: 'gallery', label: `Gallery (${gallery.length})`, icon: ImageIcon },
    { id: 'settings', label: 'Contact & Content', icon: Settings },
    { id: 'hours', label: 'Opening Hours', icon: Clock },
  ];

  return (
    <div className="min-h-screen pt-20 pb-20 bg-[#FFF8EF] text-[#241A15]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#241A15]/10 mb-6">
          <div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B51F24] hover:underline mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Storefront
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
              Laal&apos;s Kitchen Admin Dashboard
            </h1>
            <p className="text-xs text-[#5C4E46] mt-1">Signed in as {user.email}</p>
          </div>

          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#241A15]/15 bg-white hover:bg-[#F7EDE0] text-sm font-semibold text-[#171717] self-start cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Seed prompt when database has not been initialized yet */}
        {usingDefaults && (
          <div className="mb-6 bg-[#171717] text-[#FFF8EF] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-[#FFC857] shrink-0 mt-0.5" />
              <div>
                <p className="font-display font-bold text-base">Initialize Live Database Catalog</p>
                <p className="text-xs text-[#FFF8EF]/75 mt-1 max-w-2xl">
                  The storefront is currently displaying built-in sample data. Click once to save the editable categories, sample dishes, gallery photos, and verified business settings into Firestore.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleSeedCatalog}
              className="px-5 py-2.5 rounded-lg bg-[#FFC857] hover:bg-[#F47B20] text-[#171717] text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Seed Catalog Now'}
            </button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className={`mb-5 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2 ${
              notice.type === 'ok'
                ? 'bg-[#1E6B3A]/10 text-[#1E6B3A]'
                : 'bg-[#B51F24]/10 text-[#B51F24]'
            }`}
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

        {/* Tab Bar */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#B51F24] text-[#FFF8EF]'
                    : 'bg-white text-[#4A3E37] border border-[#241A15]/10 hover:text-[#171717]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#171717]">Incoming Order Requests</h2>
              <button
                type="button"
                onClick={loadOrders}
                disabled={loadingOrders}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#241A15]/15 bg-white text-xs font-semibold cursor-pointer hover:bg-[#F7EDE0]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#241A15]/10 p-10 text-center text-sm text-[#5C4E46]">
                No customer order requests yet. New orders placed from the storefront cart appear here automatically.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div key={ord.id} className="bg-white rounded-xl border border-[#241A15]/10 p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-3 mb-3 border-b border-[#241A15]/8">
                      <div>
                        <p className="text-xs text-[#6B5B51] tabular-nums">
                          {ord.orderNumber} · {ord.fulfillmentType === 'delivery' ? 'No-contact Delivery' : 'Kerbside Pickup'} ·{' '}
                          {ord.channel === 'whatsapp' ? 'WhatsApp' : 'Web Request'}
                          {ord.createdAt && ` · ${ord.createdAt.toLocaleString('en-IN')}`}
                        </p>
                        <h3 className="font-display text-base font-bold text-[#171717] mt-0.5">
                          {ord.customerName} — {ord.customerPhone}
                        </h3>
                        {ord.deliveryAddress && (
                          <p className="text-xs text-[#4A3E37] mt-1">{ord.deliveryAddress}</p>
                        )}
                        {ord.notes && (
                          <p className="text-xs text-[#6B5B51] mt-1 italic">Note: {ord.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={ord.status}
                          aria-label={`Order status for ${ord.orderNumber}`}
                          onChange={(e) => handleOrderStatus(ord.id, e.target.value as OrderStatus)}
                          className="h-9 px-3 rounded-lg border border-[#241A15]/15 bg-[#FFF8EF] text-xs font-semibold text-[#171717]"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.charAt(0).toUpperCase() + s.slice(1)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(ord.id)}
                          aria-label={`Delete order ${ord.orderNumber}`}
                          className="w-9 h-9 rounded-lg border border-[#241A15]/10 text-[#6B5B51] hover:text-[#B51F24] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <ul className="text-sm text-[#4A3E37] space-y-1">
                        {ord.items.map((it, idx) => (
                          <li key={idx} className="tabular-nums">
                            {it.quantity}× {it.name} ({formatINR(it.price * it.quantity)})
                          </li>
                        ))}
                      </ul>
                      <p className="font-display text-lg font-bold text-[#B51F24] tabular-nums">
                        Total: {formatINR(ord.total)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MENU TAB */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveMenuItem}
              className="lg:col-span-5 bg-white rounded-xl border border-[#241A15]/10 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  {editingItemId ? 'Edit Menu Item' : 'Add Menu Item'}
                </h2>
                {editingItemId && (
                  <button
                    type="button"
                    onClick={resetItemForm}
                    className="text-xs font-semibold text-[#5C4E46] hover:text-[#171717] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Dish Name *</label>
                <input
                  required
                  maxLength={LIMITS.ITEM_NAME_MAX}
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">Category *</label>
                  <select
                    value={itemForm.categoryId}
                    onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">Price (₹ INR) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={10000}
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Short Description</label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.ITEM_DESC_MAX}
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#241A15]/15 text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Image URL</label>
                <input
                  maxLength={LIMITS.URL_MAX}
                  value={itemForm.imageUrl}
                  onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
                  placeholder="https://... or select below"
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {STUDIO_IMAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.url}
                      type="button"
                      onClick={() => setItemForm({ ...itemForm, imageUrl: opt.url })}
                      className="text-[11px] px-2.5 py-1 rounded bg-[#F7EDE0] hover:bg-[#EAE0D3] text-[#4A3E37] cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">Spice Level</label>
                  <select
                    value={itemForm.spiceLevel}
                    onChange={(e) => setItemForm({ ...itemForm, spiceLevel: e.target.value as SpiceLevel })}
                    className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm bg-white"
                  >
                    <option value="mild">Mild</option>
                    <option value="medium">Medium</option>
                    <option value="hot">Hot</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={itemForm.sortOrder}
                    onChange={(e) => setItemForm({ ...itemForm, sortOrder: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-[#4A3E37] pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemForm.isVeg}
                    onChange={(e) => setItemForm({ ...itemForm, isVeg: e.target.checked })}
                  />
                  Vegetarian
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemForm.isAvailable}
                    onChange={(e) => setItemForm({ ...itemForm, isAvailable: e.target.checked })}
                  />
                  Available
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemForm.isBestseller}
                    onChange={(e) => setItemForm({ ...itemForm, isBestseller: e.target.checked })}
                  />
                  Bestseller
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemForm.isFeatured}
                    onChange={(e) => setItemForm({ ...itemForm, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] text-[#FFF8EF] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                {editingItemId ? 'Save Changes' : 'Add Dish to Menu'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-[#241A15]/10 p-4 flex items-center gap-4"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0 bg-[#171717]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-sm text-[#171717] truncate">
                      {item.name}
                      {item.isSamplePlaceholder && (
                        <span className="ml-2 text-[11px] font-normal text-[#84756B]">(Sample)</span>
                      )}
                    </p>
                    <p className="text-xs text-[#5C4E46] tabular-nums">
                      {formatINR(item.price)} · {item.isVeg ? 'Veg' : 'Non-Veg'} ·{' '}
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                      {item.isBestseller ? ' · Bestseller' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item)}
                      className="px-2.5 py-1.5 rounded-md text-xs font-semibold border border-[#241A15]/15 hover:bg-[#F7EDE0] cursor-pointer"
                    >
                      {item.isAvailable ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => {
                        setEditingItemId(item.id);
                        setItemForm({
                          name: item.name,
                          description: item.description || '',
                          categoryId: item.categoryId,
                          price: String(item.price),
                          isVeg: item.isVeg,
                          isAvailable: item.isAvailable,
                          isFeatured: item.isFeatured,
                          isBestseller: item.isBestseller,
                          isSamplePlaceholder: false,
                          imageUrl: item.imageUrl || '',
                          spiceLevel: item.spiceLevel,
                          sortOrder: String(item.sortOrder),
                        });
                      }}
                      className="w-8 h-8 rounded-md hover:bg-[#F7EDE0] flex items-center justify-center text-[#4A3E37] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => handleDeleteMenuItem(item.id)}
                      className="w-8 h-8 rounded-md hover:bg-[#B51F24]/10 flex items-center justify-center text-[#6B5B51] hover:text-[#B51F24] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 bg-white rounded-xl border border-[#241A15]/10 p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#171717]">
                {editingCatId ? 'Edit Category' : 'Add Category'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Name *</label>
                <input
                  required
                  maxLength={LIMITS.CATEGORY_NAME_MAX}
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Description</label>
                <input
                  maxLength={LIMITS.CATEGORY_DESC_MAX}
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Image URL (optional)</label>
                <input
                  maxLength={LIMITS.URL_MAX}
                  value={catForm.imageUrl}
                  onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">Order</label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={catForm.sortOrder}
                    onChange={(e) => setCatForm({ ...catForm, sortOrder: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm tabular-nums"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#171717] pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={catForm.active}
                    onChange={(e) => setCatForm({ ...catForm, active: e.target.checked })}
                  />
                  Visible on storefront
                </label>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 rounded-lg bg-[#B51F24] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
                >
                  {editingCatId ? 'Update Category' : 'Create Category'}
                </button>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={resetCatForm}
                    className="px-4 py-2.5 rounded-lg border border-[#241A15]/15 text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-xl border border-[#241A15]/10 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-[#171717]">{cat.name}</p>
                    <p className="text-xs text-[#5C4E46] truncate">
                      Order {cat.sortOrder} · {cat.active ? 'Active' : 'Hidden'}
                      {cat.description ? ` · ${cat.description}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCatForm({
                          name: cat.name,
                          slug: cat.slug,
                          description: cat.description || '',
                          imageUrl: cat.imageUrl || '',
                          iconKey: cat.iconKey || 'flame',
                          sortOrder: String(cat.sortOrder),
                          active: cat.active,
                        });
                      }}
                      className="w-8 h-8 rounded-md hover:bg-[#F7EDE0] flex items-center justify-center cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="w-8 h-8 rounded-md hover:bg-[#B51F24]/10 text-[#6B5B51] hover:text-[#B51F24] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveGallery}
              className="lg:col-span-5 bg-white rounded-xl border border-[#241A15]/10 p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#171717]">
                {editingGalId ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Title *</label>
                <input
                  required
                  maxLength={LIMITS.GALLERY_TITLE_MAX}
                  value={galForm.title}
                  onChange={(e) => setGalForm({ ...galForm, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Category *</label>
                <input
                  required
                  maxLength={LIMITS.GALLERY_CATEGORY_MAX}
                  value={galForm.category}
                  onChange={(e) => setGalForm({ ...galForm, category: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Image URL *</label>
                <input
                  required
                  maxLength={LIMITS.URL_MAX}
                  value={galForm.imageUrl}
                  onChange={(e) => setGalForm({ ...galForm, imageUrl: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {STUDIO_IMAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.url}
                      type="button"
                      onClick={() => setGalForm({ ...galForm, imageUrl: opt.url })}
                      className="text-[11px] px-2.5 py-1 rounded bg-[#F7EDE0] hover:bg-[#EAE0D3] text-[#4A3E37] cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Alt Text (SEO)</label>
                <input
                  maxLength={LIMITS.GALLERY_ALT_MAX}
                  value={galForm.altText}
                  onChange={(e) => setGalForm({ ...galForm, altText: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-[#B51F24] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
              >
                {editingGalId ? 'Update Photo' : 'Add Photo'}
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {gallery.map((g) => (
                <div key={g.id} className="bg-white rounded-xl border border-[#241A15]/10 overflow-hidden">
                  <SafeImage src={g.imageUrl} alt={g.altText} className="w-full aspect-[4/3] object-cover" />
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#171717] truncate">{g.title}</p>
                      <p className="text-xs text-[#6B5B51] truncate">{g.category}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGalId(g.id);
                          setGalForm({
                            title: g.title,
                            category: g.category,
                            imageUrl: g.imageUrl,
                            altText: g.altText,
                            sortOrder: String(g.sortOrder),
                          });
                        }}
                        className="w-8 h-8 rounded-md hover:bg-[#F7EDE0] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(g.id)}
                        className="w-8 h-8 rounded-md hover:bg-[#B51F24]/10 text-[#6B5B51] hover:text-[#B51F24] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl bg-white rounded-xl border border-[#241A15]/10 p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-[#171717]">
              Homepage Content, Contact &amp; WhatsApp
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Business Name</label>
                <input
                  required
                  value={settingsDraft.businessName}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, businessName: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Hindi Name</label>
                <input
                  required
                  value={settingsDraft.hindiName}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, hindiName: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1">Hero Headline</label>
              <input
                required
                maxLength={LIMITS.HEADLINE_MAX}
                value={settingsDraft.heroHeadline}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1">Hero Subheading</label>
              <textarea
                rows={2}
                required
                maxLength={LIMITS.SUBHEADING_MAX}
                value={settingsDraft.heroSubheading}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubheading: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#241A15]/15 text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1">About Us Paragraph</label>
              <textarea
                rows={3}
                maxLength={LIMITS.ABOUT_MAX}
                value={settingsDraft.aboutText || ''}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, aboutText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#241A15]/15 text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Public Phone</label>
                <input
                  required
                  value={settingsDraft.phone}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Verified WhatsApp Number (with country code)
                </label>
                <input
                  placeholder="e.g. 918318188392"
                  value={settingsDraft.whatsappNumber || ''}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      whatsappNumber: e.target.value.replace(/[^0-9]/g, '').slice(0, LIMITS.WHATSAPP_MAX),
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm tabular-nums"
                />
                <p className="text-[11px] text-[#6B5B51] mt-1">
                  Leave blank until verified. Once set, customers can send orders straight to WhatsApp.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1">Address</label>
              <input
                required
                maxLength={LIMITS.ADDRESS_MAX}
                value={settingsDraft.address}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Google Plus Code</label>
                <input
                  value={settingsDraft.plusCode || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, plusCode: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Google Reviews Link</label>
                <input
                  value={settingsDraft.googleReviewsUrl || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, googleReviewsUrl: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Instagram URL</label>
                <input
                  value={settingsDraft.instagramUrl || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">Facebook URL</label>
                <input
                  value={settingsDraft.facebookUrl || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#241A15]/15 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] text-[#FFF8EF] text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              Save Store Settings
            </button>
          </form>
        )}

        {/* HOURS TAB */}
        {activeTab === 'hours' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl bg-white rounded-xl border border-[#241A15]/10 p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#171717] mb-2">
              Weekly Opening Hours (IST)
            </h2>
            <p className="text-xs text-[#6B5B51] mb-4">
              Overnight times such as 19:00 to 03:00 are handled automatically across midnight.
            </p>

            <div className="divide-y divide-[#241A15]/8">
              {ORDERED_DAYS.map((day) => {
                const sched = settingsDraft.hours[day.key];
                return (
                  <div key={day.key} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <span className="sm:col-span-3 font-display font-semibold text-sm text-[#171717]">
                      {day.label}
                    </span>
                    <label className="sm:col-span-2 flex items-center gap-2 text-xs text-[#4A3E37] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sched.closed}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            hours: {
                              ...settingsDraft.hours,
                              [day.key]: {
                                ...sched,
                                closed: e.target.checked,
                                label: e.target.checked ? 'Closed' : sched.label || '7:00 PM – 3:00 AM',
                              },
                            },
                          })
                        }
                      />
                      Closed
                    </label>
                    <input
                      type="time"
                      disabled={sched.closed}
                      value={sched.open}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          hours: {
                            ...settingsDraft.hours,
                            [day.key]: { ...sched, open: e.target.value },
                          },
                        })
                      }
                      className="sm:col-span-2 h-9 px-2 rounded-lg border border-[#241A15]/15 text-xs disabled:opacity-40"
                    />
                    <input
                      type="time"
                      disabled={sched.closed}
                      value={sched.close}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          hours: {
                            ...settingsDraft.hours,
                            [day.key]: { ...sched, close: e.target.value },
                          },
                        })
                      }
                      className="sm:col-span-2 h-9 px-2 rounded-lg border border-[#241A15]/15 text-xs disabled:opacity-40"
                    />
                    <input
                      placeholder="Display label"
                      disabled={sched.closed}
                      value={sched.label}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          hours: {
                            ...settingsDraft.hours,
                            [day.key]: { ...sched, label: e.target.value },
                          },
                        })
                      }
                      className="sm:col-span-3 h-9 px-2.5 rounded-lg border border-[#241A15]/15 text-xs disabled:opacity-40"
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] text-[#FFF8EF] text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              Save Opening Hours
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
