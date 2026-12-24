export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface DaySchedule {
  closed: boolean;
  open: string;  // 24h HH:mm e.g. "19:00"
  close: string; // 24h HH:mm e.g. "03:00"
  label: string; // e.g. "7:00 PM – 3:00 AM"
}

export type WeeklyHours = Record<DayKey, DaySchedule>;

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  iconKey?: string;
  sortOrder: number;
  active: boolean;
}

export type SpiceLevel = 'mild' | 'medium' | 'hot';

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  categoryId: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isSamplePlaceholder?: boolean;
  imageUrl?: string;
  spiceLevel: SpiceLevel;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

export interface StoreSettings {
  businessName: string;
  hindiName: string;
  tagline?: string;
  heroHeadline: string;
  heroSubheading: string;
  aboutText?: string;
  phone: string;
  whatsappNumber?: string;
  address: string;
  plusCode?: string;
  googleReviewsUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  hours: WeeklyHours;
}

export type FulfillmentType = 'pickup' | 'delivery';
export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface OrderLineItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string;
  notes?: string;
  items: OrderLineItem[];
  subtotal: number;
  total: number;
  status: OrderStatus;
  channel: 'web_inquiry' | 'whatsapp';
  createdAt?: Date | null;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}
