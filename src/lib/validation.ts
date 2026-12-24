// Synchronized with firebase-blueprint.json and firestore.rules
export const LIMITS = {
  ID_MAX: 128,
  CATEGORY_NAME_MAX: 60,
  CATEGORY_SLUG_MAX: 60,
  CATEGORY_DESC_MAX: 180,
  ITEM_NAME_MAX: 80,
  ITEM_DESC_MAX: 260,
  ITEM_PRICE_MIN: 1,
  ITEM_PRICE_MAX: 10000,
  URL_MAX: 500,
  GALLERY_TITLE_MAX: 80,
  GALLERY_CATEGORY_MAX: 50,
  GALLERY_ALT_MAX: 180,
  CUSTOMER_NAME_MIN: 2,
  CUSTOMER_NAME_MAX: 80,
  PHONE_MIN: 7,
  PHONE_MAX: 20,
  ADDRESS_MAX: 300,
  NOTES_MAX: 300,
  ORDER_ITEMS_MAX: 30,
  WHATSAPP_MAX: 20,
  HEADLINE_MAX: 100,
  SUBHEADING_MAX: 280,
  ABOUT_MAX: 600,
} as const;

export const REGEX = {
  ID: /^[a-zA-Z0-9_-]+$/,
  SLUG: /^[a-z0-9-]+$/,
  WHATSAPP: /^[0-9]{0,20}$/,
  PHONE_INPUT: /^[0-9+\-\s()]{7,20}$/,
  ORDER_NUMBER: /^[a-zA-Z0-9-]+$/,
} as const;

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, LIMITS.CATEGORY_SLUG_MAX) || 'category';
}

export function toSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, LIMITS.ID_MAX);
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
