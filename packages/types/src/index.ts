import { z } from 'zod';

export type Locale = 'uz' | 'uz-cyrl' | 'ru';

export interface LocalizedText {
  uz: string;
  'uz-cyrl': string;
  ru: string;
}

export type UserRole = 'ADMIN' | 'MANAGER' | 'WAREHOUSE' | 'COURIER' | 'CUSTOMER';

export type ProductCondition = 'NEW' | 'OPEN_BOX' | 'USED';

export type SerialStatus = 'IN_STOCK' | 'RESERVED' | 'SOLD' | 'WARRANTY';

export type OrderStatus =
  | 'NEW'
  | 'CONFIRMED'
  | 'PACKING'
  | 'COURIER'
  | 'DELIVERED'
  | 'CANCELLED';

export type DeliveryType = 'TERMIZ_EXPRESS' | 'PICKUP' | 'REGION_COURIER';

export type PaymentMethod = 'PAYME' | 'CLICK' | 'UZUM' | 'INSTALLMENT' | 'CASH';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description?: LocalizedText;
  icon: string;
  image?: string;
  sortOrder: number;
  active: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  logo?: string;
  active: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  color: string;
  colorHex: string;
  storage?: string;
  ram?: string;
  condition: ProductCondition;
  conditionNote?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  stock: number;
  active: boolean;
}

export interface SerialItem {
  id: string;
  variantId: string;
  imeiOrSerial: string;
  status: SerialStatus;
  orderId?: string;
  orderItemId?: string;
  warrantyExpiresAt?: string;
  note?: string;
  createdAt: string;
}

export interface ProductSpec {
  label: LocalizedText;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  brandId: string;
  images: string[];
  specs: ProductSpec[];
  warrantyMonths: number;
  isFeatured: boolean;
  isHotDeal: boolean;
  isNewArrival: boolean;
  rating: number;
  reviewCount: number;
  active: boolean;
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface Banner {
  id: string;
  placement: 'HERO' | 'PROMO' | 'SIDE';
  badge?: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  ctaLabel: LocalizedText;
  link: string;
  image: string;
  theme: 'dark' | 'light';
  sortOrder: number;
  active: boolean;
}

export interface InstallmentPlan {
  id: string;
  provider: string;
  months: number;
  markupPercent: number;
  downPaymentPercent: number;
  minAmount: number;
  maxAmount: number;
  active: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
  minOrder: number;
  maxUses: number;
  usedCount: number;
  expiresAt?: string;
  active: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  sku: string;
  image: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  assignedSerial?: string;
  warrantyMonths: number;
  warrantyExpiresAt?: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  at: string;
  note?: string;
  actor?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  deliveryType: DeliveryType;
  address?: string;
  landmark?: string;
  lat?: number;
  lng?: number;
  courierName?: string;
  courierPhone?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  installmentProvider?: string;
  installmentMonths?: number;
  monthlyPayment?: number;
  promoCode?: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  comment?: string;
  items: OrderItem[];
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  phone: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: LocalizedText;
  announcement: {
    enabled: boolean;
    text: LocalizedText;
    link?: string;
  };
  contact: {
    phone: string;
    secondaryPhone: string;
    telegram: string;
    instagram: string;
    email: string;
    address: LocalizedText;
    workHours: LocalizedText;
    lat: number;
    lng: number;
  };
  delivery: {
    termizExpressFee: number;
    regionCourierFee: number;
    freeDeliveryThreshold: number;
    expressEtaMinutes: number;
    pickupAddress: LocalizedText;
  };
  finance: {
    usdRate: number;
    showUsdEquivalent: boolean;
    defaultWarrantyMonths: number;
  };
  seo: {
    title: LocalizedText;
    description: LocalizedText;
  };
  integrations: {
    paymeEnabled: boolean;
    clickEnabled: boolean;
    uzumEnabled: boolean;
    cashEnabled: boolean;
    installmentEnabled: boolean;
    telegramAlertsEnabled: boolean;
    telegramBotConfigured: boolean;
    smsProvider: 'console' | 'eskiz' | 'playmobile';
  };
  homepage: {
    showHotDeals: boolean;
    showInstallmentSection: boolean;
    showBrands: boolean;
    showStoreSection: boolean;
  };
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
  createdAt: string;
}

export type InquiryStatus = 'NEW' | 'CONTACTED' | 'CLOSED';

export interface CustomerInquiry {
  id: string;
  name: string;
  phone: string;
  topic?: string;
  message?: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  averageOrderValue: number;
  totalProducts: number;
  lowStockVariants: number;
  serialsInStock: number;
  ordersByStatus: Record<OrderStatus, number>;
  revenueByDay: { date: string; revenue: number; orders: number }[];
  topProducts: { productId: string; name: string; sold: number; revenue: number }[];
}

// ---------- Zod Validation Schemas ----------

export const localizedTextSchema = z.object({
  uz: z.string().min(1),
  'uz-cyrl': z.string().min(1),
  ru: z.string().min(1),
});

export const uzPhoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, ''))
  .refine((v) => /^\+?998\d{9}$/.test(v), {
    message: 'Telefon raqam +998XXXXXXXXX formatida bo‘lishi kerak',
  })
  .transform((v) => (v.startsWith('+') ? v : `+${v}`));

export const productVariantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().min(2).max(64),
  color: z.string().min(1).max(64),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#121316'),
  storage: z.string().max(32).optional(),
  ram: z.string().max(32).optional(),
  condition: z.enum(['NEW', 'OPEN_BOX', 'USED']).default('NEW'),
  conditionNote: z.string().max(240).optional(),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative().optional(),
  costPrice: z.number().nonnegative().optional(),
  stock: z.number().int().nonnegative().default(0),
  active: z.boolean().default(true),
});

export const createProductSchema = z.object({
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  name: localizedTextSchema,
  shortDescription: localizedTextSchema,
  description: localizedTextSchema,
  categoryId: z.string().min(1),
  brandId: z.string().min(1),
  images: z.array(z.string().min(1)).min(1),
  specs: z.array(z.object({ label: localizedTextSchema, value: z.string().min(1) })).default([]),
  warrantyMonths: z.number().int().min(0).max(60).default(12),
  isFeatured: z.boolean().default(false),
  isHotDeal: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  active: z.boolean().default(true),
  variants: z.array(productVariantSchema).min(1),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: uzPhoneSchema,
  deliveryType: z.enum(['TERMIZ_EXPRESS', 'PICKUP', 'REGION_COURIER']),
  address: z.string().max(300).optional(),
  landmark: z.string().max(200).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  paymentMethod: z.enum(['PAYME', 'CLICK', 'UZUM', 'INSTALLMENT', 'CASH']),
  installmentPlanId: z.string().optional(),
  promoCode: z.string().max(40).optional(),
  comment: z.string().max(500).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['NEW', 'CONFIRMED', 'PACKING', 'COURIER', 'DELIVERED', 'CANCELLED']),
  note: z.string().max(300).optional(),
  courierName: z.string().max(120).optional(),
  courierPhone: z.string().max(30).optional(),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional(),
});

export const requestOtpSchema = z.object({
  phone: uzPhoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: uzPhoneSchema,
  code: z.string().trim().min(4).max(8),
  fullName: z.string().trim().max(120).optional(),
});

export const adminPasswordLoginSchema = z.object({
  phone: uzPhoneSchema,
  passcode: z.string().min(4).max(100),
});

export const createSerialSchema = z.object({
  variantId: z.string().min(1),
  imeiOrSerial: z.string().trim().min(4).max(64),
  note: z.string().max(240).optional(),
});

export const createInquirySchema = z.object({
  name: z.string().trim().min(2, 'Ismingizni kiriting').max(120),
  phone: uzPhoneSchema,
  topic: z.string().trim().max(120).optional(),
  message: z.string().trim().max(1000).optional(),
});

export function pickLocale(text: LocalizedText | undefined, locale: Locale): string {
  if (!text) return '';
  return text[locale] || text.uz || text.ru || text['uz-cyrl'] || '';
}

export function formatUZS(amount: number): string {
  return `${Math.round(amount).toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} so‘m`;
}

export function calculateInstallmentMonthly(
  price: number,
  months: number,
  markupPercent: number,
  downPaymentPercent = 0,
): { monthly: number; total: number; downPayment: number } {
  const downPayment = Math.round((price * downPaymentPercent) / 100);
  const principal = Math.max(0, price - downPayment);
  const totalWithMarkup = Math.round(principal * (1 + markupPercent / 100));
  const monthly = Math.ceil(totalWithMarkup / Math.max(1, months) / 1000) * 1000;
  return {
    downPayment,
    monthly,
    total: downPayment + totalWithMarkup,
  };
}
