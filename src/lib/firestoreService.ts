import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_MENU_ITEMS,
  DEFAULT_STORE_SETTINGS,
} from '../data/defaults';
import {
  Category,
  GalleryItem,
  MenuItem,
  OrderRecord,
  OrderStatus,
  StoreSettings,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { LIMITS, toSafeId } from './validation';

export interface StorefrontData {
  categories: Category[];
  menuItems: MenuItem[];
  gallery: GalleryItem[];
  settings: StoreSettings;
  usingDefaults: boolean;
}

export async function fetchStorefrontData(): Promise<StorefrontData> {
  try {
    const [catSnap, itemSnap, galSnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(50))),
      getDocs(query(collection(db, 'menuItems'), orderBy('sortOrder', 'asc'), limit(150))),
      getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'), limit(60))),
      getDoc(doc(db, 'settings', 'store')),
    ]);

    const hasSeeded = !catSnap.empty || !itemSnap.empty || settingsSnap.exists();

    const categories: Category[] = catSnap.empty
      ? DEFAULT_CATEGORIES
      : catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));

    const menuItems: MenuItem[] = itemSnap.empty
      ? DEFAULT_MENU_ITEMS
      : itemSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MenuItem, 'id'>) }));

    const gallery: GalleryItem[] = galSnap.empty
      ? DEFAULT_GALLERY_ITEMS
      : galSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));

    const settings: StoreSettings = settingsSnap.exists()
      ? (settingsSnap.data() as StoreSettings)
      : DEFAULT_STORE_SETTINGS;

    return { categories, menuItems, gallery, settings, usingDefaults: !hasSeeded };
  } catch (err) {
    console.warn('Falling back to default storefront catalog:', err);
    return {
      categories: DEFAULT_CATEGORIES,
      menuItems: DEFAULT_MENU_ITEMS,
      gallery: DEFAULT_GALLERY_ITEMS,
      settings: DEFAULT_STORE_SETTINGS,
      usingDefaults: true,
    };
  }
}

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (email === 'amit7724098@gmail.com' && emailVerified === true) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

// One-click explicit admin action to seed the initial catalog to Firestore
export async function seedInitialCatalog(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const cat of DEFAULT_CATEGORIES) {
      const { id, ...rest } = cat;
      batch.set(doc(db, 'categories', id), {
        name: rest.name.slice(0, LIMITS.CATEGORY_NAME_MAX),
        slug: rest.slug.slice(0, LIMITS.CATEGORY_SLUG_MAX),
        ...(rest.description ? { description: rest.description.slice(0, LIMITS.CATEGORY_DESC_MAX) } : {}),
        ...(rest.imageUrl ? { imageUrl: rest.imageUrl.slice(0, LIMITS.URL_MAX) } : {}),
        ...(rest.iconKey ? { iconKey: rest.iconKey.slice(0, 40) } : {}),
        sortOrder: rest.sortOrder,
        active: rest.active,
        updatedAt: serverTimestamp(),
      });
    }
    for (const item of DEFAULT_MENU_ITEMS) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'menuItems', id), {
        name: rest.name.slice(0, LIMITS.ITEM_NAME_MAX),
        ...(rest.description ? { description: rest.description.slice(0, LIMITS.ITEM_DESC_MAX) } : {}),
        categoryId: rest.categoryId,
        price: rest.price,
        isVeg: rest.isVeg,
        isAvailable: rest.isAvailable,
        isFeatured: rest.isFeatured,
        isBestseller: rest.isBestseller,
        isSamplePlaceholder: Boolean(rest.isSamplePlaceholder),
        ...(rest.imageUrl ? { imageUrl: rest.imageUrl.slice(0, LIMITS.URL_MAX) } : {}),
        spiceLevel: rest.spiceLevel,
        sortOrder: rest.sortOrder,
        updatedAt: serverTimestamp(),
      });
    }
    for (const g of DEFAULT_GALLERY_ITEMS) {
      const { id, ...rest } = g;
      batch.set(doc(db, 'gallery', id), {
        title: rest.title.slice(0, LIMITS.GALLERY_TITLE_MAX),
        category: rest.category.slice(0, LIMITS.GALLERY_CATEGORY_MAX),
        imageUrl: rest.imageUrl.slice(0, LIMITS.URL_MAX),
        altText: rest.altText.slice(0, LIMITS.GALLERY_ALT_MAX),
        sortOrder: rest.sortOrder,
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'settings', 'store'), {
      ...DEFAULT_STORE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function saveCategory(cat: Omit<Category, 'id'>, id?: string): Promise<string> {
  const docId = id || toSafeId('cat');
  const payload = {
    name: cat.name.trim().slice(0, LIMITS.CATEGORY_NAME_MAX),
    slug: cat.slug.trim().slice(0, LIMITS.CATEGORY_SLUG_MAX),
    description: (cat.description || '').trim().slice(0, LIMITS.CATEGORY_DESC_MAX),
    imageUrl: (cat.imageUrl || '').trim().slice(0, LIMITS.URL_MAX),
    iconKey: (cat.iconKey || 'utensils').trim().slice(0, 40),
    sortOrder: Number.isFinite(cat.sortOrder) ? Math.max(0, Math.min(1000, Math.round(cat.sortOrder))) : 1,
    active: Boolean(cat.active),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'categories', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${docId}`);
  }
}

export async function deleteCategoryDoc(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
  }
}

export async function saveMenuItem(item: Omit<MenuItem, 'id'>, id?: string): Promise<string> {
  const docId = id || toSafeId('dish');
  const payload = {
    name: item.name.trim().slice(0, LIMITS.ITEM_NAME_MAX),
    description: (item.description || '').trim().slice(0, LIMITS.ITEM_DESC_MAX),
    categoryId: item.categoryId,
    price: Math.max(LIMITS.ITEM_PRICE_MIN, Math.min(LIMITS.ITEM_PRICE_MAX, Math.round(Number(item.price)))),
    isVeg: Boolean(item.isVeg),
    isAvailable: Boolean(item.isAvailable),
    isFeatured: Boolean(item.isFeatured),
    isBestseller: Boolean(item.isBestseller),
    isSamplePlaceholder: Boolean(item.isSamplePlaceholder),
    imageUrl: (item.imageUrl || '').trim().slice(0, LIMITS.URL_MAX),
    spiceLevel: item.spiceLevel,
    sortOrder: Number.isFinite(item.sortOrder) ? Math.max(0, Math.min(1000, Math.round(item.sortOrder))) : 1,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'menuItems', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `menuItems/${docId}`);
  }
}

export async function deleteMenuItemDoc(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'menuItems', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `menuItems/${id}`);
  }
}

export async function saveGalleryItem(item: Omit<GalleryItem, 'id'>, id?: string): Promise<string> {
  const docId = id || toSafeId('gal');
  const payload = {
    title: item.title.trim().slice(0, LIMITS.GALLERY_TITLE_MAX),
    category: item.category.trim().slice(0, LIMITS.GALLERY_CATEGORY_MAX),
    imageUrl: item.imageUrl.trim().slice(0, LIMITS.URL_MAX),
    altText: item.altText.trim().slice(0, LIMITS.GALLERY_ALT_MAX),
    sortOrder: Number.isFinite(item.sortOrder) ? Math.max(0, Math.min(1000, Math.round(item.sortOrder))) : 1,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'gallery', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery/${docId}`);
  }
}

export async function deleteGalleryItemDoc(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const cleanWhatsapp = (settings.whatsappNumber || '').replace(/[^0-9]/g, '').slice(0, LIMITS.WHATSAPP_MAX);
  const payload = {
    businessName: settings.businessName.trim().slice(0, 80),
    hindiName: settings.hindiName.trim().slice(0, 80),
    tagline: (settings.tagline || '').trim().slice(0, 180),
    heroHeadline: settings.heroHeadline.trim().slice(0, LIMITS.HEADLINE_MAX),
    heroSubheading: settings.heroSubheading.trim().slice(0, LIMITS.SUBHEADING_MAX),
    aboutText: (settings.aboutText || '').trim().slice(0, LIMITS.ABOUT_MAX),
    phone: settings.phone.trim().slice(0, 30),
    whatsappNumber: cleanWhatsapp,
    address: settings.address.trim().slice(0, LIMITS.ADDRESS_MAX),
    plusCode: (settings.plusCode || '').trim().slice(0, 80),
    googleReviewsUrl: (settings.googleReviewsUrl || '').trim().slice(0, 400),
    instagramUrl: (settings.instagramUrl || '').trim().slice(0, 300),
    facebookUrl: (settings.facebookUrl || '').trim().slice(0, 300),
    hours: settings.hours,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'settings', 'store'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/store');
  }
}

export async function submitCustomerOrder(input: {
  customerName: string;
  customerPhone: string;
  fulfillmentType: 'pickup' | 'delivery';
  deliveryAddress?: string;
  notes?: string;
  items: { itemId: string; name: string; price: number; quantity: number; isVeg: boolean }[];
  subtotal: number;
  total: number;
  channel: 'web_inquiry' | 'whatsapp';
}): Promise<{ id: string; orderNumber: string }> {
  const id = toSafeId('ord');
  const orderNumber = `LK-${Date.now().toString().slice(-6)}`;
  const payload = {
    orderNumber,
    customerName: input.customerName.trim().slice(0, LIMITS.CUSTOMER_NAME_MAX),
    customerPhone: input.customerPhone.trim().slice(0, LIMITS.PHONE_MAX),
    fulfillmentType: input.fulfillmentType,
    ...(input.fulfillmentType === 'delivery' && input.deliveryAddress
      ? { deliveryAddress: input.deliveryAddress.trim().slice(0, LIMITS.ADDRESS_MAX) }
      : {}),
    ...(input.notes?.trim() ? { notes: input.notes.trim().slice(0, LIMITS.NOTES_MAX) } : {}),
    items: input.items.slice(0, LIMITS.ORDER_ITEMS_MAX),
    subtotal: Math.max(1, Math.min(50000, Math.round(input.subtotal))),
    total: Math.max(1, Math.min(50000, Math.round(input.total))),
    status: 'pending' as const,
    channel: input.channel,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'orders', id), payload);
    return { id, orderNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function fetchOrdersForAdmin(): Promise<OrderRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderNumber: data.orderNumber,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        fulfillmentType: data.fulfillmentType,
        deliveryAddress: data.deliveryAddress,
        notes: data.notes,
        items: data.items || [],
        subtotal: data.subtotal,
        total: data.total,
        status: data.status,
        channel: data.channel,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function deleteOrderDoc(orderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
  }
}
