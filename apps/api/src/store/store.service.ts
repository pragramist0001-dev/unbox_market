import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import {
  AuditLog,
  Banner,
  Brand,
  Category,
  CustomerInquiry,
  DashboardStats,
  InquiryStatus,
  InstallmentPlan,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCondition,
  ProductVariant,
  PromoCode,
  SerialItem,
  SerialStatus,
  SiteSettings,
  User,
  UserRole,
  calculateInstallmentMonthly,
} from '@unbox/types';
import { levenshteinDistance } from '../common/security';
import { createSeedData, StoreSnapshot, StoredUser } from './seed-data';

export interface ProductQuery {
  q?: string;
  category?: string;
  brand?: string;
  condition?: ProductCondition;
  minPrice?: number;
  maxPrice?: number;
  storage?: string;
  ram?: string;
  color?: string;
  featured?: boolean;
  hotDeal?: boolean;
  newArrival?: boolean;
  includeInactive?: boolean;
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'newest' | 'rating';
}

@Injectable()
export class StoreService implements OnModuleInit {
  private readonly logger = new Logger(StoreService.name);
  private readonly dataFile: string;
  private state!: StoreSnapshot;

  constructor() {
    this.dataFile = path.resolve(process.cwd(), 'data', 'unbox-store.json');
  }

  onModuleInit() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(this.dataFile)) {
        const raw = fs.readFileSync(this.dataFile, 'utf8');
        this.state = JSON.parse(raw) as StoreSnapshot;
        if (!Array.isArray(this.state.inquiries)) {
          this.state.inquiries = [];
        }
        // Keep exact Yandex Maps Unbox organization coordinates
        if (this.state.settings?.contact) {
          this.state.settings.contact.lat = 37.235195;
          this.state.settings.contact.lng = 67.280552;
        }
        // Ensure multiple HERO promo banners for the homepage slider
        const heroCount = this.state.banners.filter((b) => b.placement === 'HERO').length;
        if (heroCount < 2) {
          this.state.banners.push(
            {
              id: 'bn-hero-2',
              placement: 'HERO',
              badge: { uz: 'CHEGIRMA AKSIYA', 'uz-cyrl': 'ЧЕГИРМА АКЦИЯ', ru: 'АКЦИЯ НЕДЕЛИ' },
              title: {
                uz: 'Samsung S25 Ultra — 910 000 so‘m chegirma',
                'uz-cyrl': 'Samsung S25 Ultra — 910 000 сўм чегирма',
                ru: 'Samsung S25 Ultra — скидка 910 000 сум',
              },
              subtitle: {
                uz: 'TERMIZ300 promo-kodi bilan qo‘shimcha 300 000 so‘m tejang. Skladda mavjud!',
                'uz-cyrl': 'TERMIZ300 промо-коди билан қўшимча 300 000 сўм тежанг. Складда мавжуд!',
                ru: 'Дополнительная скидка 300 000 сум по промокоду TERMIZ300. В наличии!',
              },
              ctaLabel: { uz: 'Aksiyani ko‘rish', 'uz-cyrl': 'Акцияни кўриш', ru: 'Смотреть акцию' },
              link: '/product/samsung-galaxy-s25-ultra',
              image: '/images/samsung-s25.jpg',
              theme: 'dark',
              sortOrder: 2,
              active: true,
            },
            {
              id: 'bn-hero-3',
              placement: 'HERO',
              badge: { uz: 'NASIYA 0%', 'uz-cyrl': 'НАСИЯ 0%', ru: 'РАССРОЧКА 0%' },
              title: {
                uz: 'Noutbuklar va gadjetlar — 24 oygacha bo‘lib to‘lash',
                'uz-cyrl': 'Ноутбуклар ва гаджетлар — 24 ойгача бўлиб тўлаш',
                ru: 'Ноутбуки и гаджеты — рассрочка до 24 месяцев',
              },
              subtitle: {
                uz: 'Uzum Nasiya, Alif va Anorbank orqali pasport bilan 15 daqiqada rasmiylashtiring.',
                'uz-cyrl': 'Uzum Nasiya, Alif ва Anorbank орқали паспорт билан 15 дақиқада расмийлаштиринг.',
                ru: 'Оформление за 15 минут по паспорту через Uzum Nasiya, Alif и Anorbank.',
              },
              ctaLabel: { uz: 'Katalogga o‘tish', 'uz-cyrl': 'Каталогга ўтиш', ru: 'В каталог' },
              link: '/catalog?category=laptops',
              image: '/images/promo-laptops.jpg',
              theme: 'dark',
              sortOrder: 3,
              active: true,
            },
          );
        }
        // Ensure products have multi-image gallery for card carousels
        for (const p of this.state.products) {
          if (p.images.length === 1) {
            if (p.slug.includes('iphone')) p.images.push('/images/samsung-s25.jpg', '/images/hero-tech.jpg');
            else if (p.slug.includes('samsung')) p.images.push('/images/xiaomi-phone.jpg', '/images/hero-tech.jpg');
            else if (p.slug.includes('macbook')) p.images.push('/images/promo-laptops.jpg', '/images/gaming-laptop.jpg');
            else if (p.slug.includes('legion')) p.images.push('/images/promo-laptops.jpg', '/images/macbook-air-m3.jpg');
            else if (p.slug.includes('watch')) p.images.push('/images/hero-tech.jpg');
            else if (p.slug.includes('airpods')) p.images.push('/images/sony-headphones.jpg');
            else if (p.slug.includes('sony')) p.images.push('/images/airpods-max.jpg');
            else if (p.slug.includes('ipad')) p.images.push('/images/macbook-air-m3.jpg');
            else if (p.slug.includes('xiaomi')) p.images.push('/images/samsung-s25.jpg');
            else p.images.push('/images/iphone-16-pro.jpg');
          }
        }
        this.persist();
        this.logger.log(`Store loaded from ${this.dataFile} (${this.state.products.length} products)`);
        return;
      }
    } catch (err) {
      this.logger.warn(`Failed to read store file, regenerating seed: ${String(err)}`);
    }
    this.state = createSeedData();
    this.persist();
    this.logger.log(`Seed store created at ${this.dataFile}`);
  }

  private persist() {
    try {
      const dir = path.dirname(this.dataFile);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const tmp = `${this.dataFile}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf8');
      fs.renameSync(tmp, this.dataFile);
    } catch (err) {
      this.logger.error(`Failed to persist store: ${String(err)}`);
    }
  }

  private logAudit(actor: string, action: string, entity: string, entityId?: string, details?: string) {
    const entry: AuditLog = {
      id: `aud-${randomUUID().slice(0, 8)}`,
      actor,
      action,
      entity,
      entityId,
      details,
      createdAt: new Date().toISOString(),
    };
    this.state.auditLogs.unshift(entry);
    if (this.state.auditLogs.length > 500) {
      this.state.auditLogs.length = 500;
    }
  }

  // ---------- Public Getters ----------

  getSettings(): SiteSettings {
    return this.state.settings;
  }

  updateSettings(patch: Partial<SiteSettings>, actor: string): SiteSettings {
    const cur = this.state.settings;
    this.state.settings = {
      ...cur,
      ...patch,
      announcement: patch.announcement ? { ...cur.announcement, ...patch.announcement } : cur.announcement,
      contact: patch.contact ? { ...cur.contact, ...patch.contact } : cur.contact,
      delivery: patch.delivery ? { ...cur.delivery, ...patch.delivery } : cur.delivery,
      finance: patch.finance ? { ...cur.finance, ...patch.finance } : cur.finance,
      seo: patch.seo ? { ...cur.seo, ...patch.seo } : cur.seo,
      integrations: patch.integrations ? { ...cur.integrations, ...patch.integrations } : cur.integrations,
      homepage: patch.homepage ? { ...cur.homepage, ...patch.homepage } : cur.homepage,
      updatedAt: new Date().toISOString(),
    };
    this.logAudit(actor, 'UPDATE', 'SiteSettings', 'global', 'Sayt sozlamalari yangilandi');
    this.persist();
    return this.state.settings;
  }

  listBanners(includeInactive = false): Banner[] {
    return [...this.state.banners]
      .filter((b) => includeInactive || b.active)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  saveBanner(data: Omit<Banner, 'id'> & { id?: string }, actor: string): Banner {
    if (data.id) {
      const idx = this.state.banners.findIndex((b) => b.id === data.id);
      if (idx === -1) throw new NotFoundException('Banner topilmadi');
      const updated: Banner = { ...this.state.banners[idx], ...data, id: data.id };
      this.state.banners[idx] = updated;
      this.logAudit(actor, 'UPDATE', 'Banner', updated.id, updated.title.uz);
      this.persist();
      return updated;
    }
    const created: Banner = { ...data, id: `bn-${randomUUID().slice(0, 8)}` };
    this.state.banners.push(created);
    this.logAudit(actor, 'CREATE', 'Banner', created.id, created.title.uz);
    this.persist();
    return created;
  }

  deleteBanner(id: string, actor: string) {
    this.state.banners = this.state.banners.filter((b) => b.id !== id);
    this.logAudit(actor, 'DELETE', 'Banner', id);
    this.persist();
    return { ok: true };
  }

  listCategories(includeInactive = false): Category[] {
    return [...this.state.categories]
      .filter((c) => includeInactive || c.active)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  saveCategory(data: Omit<Category, 'id'> & { id?: string }, actor: string): Category {
    if (data.id) {
      const idx = this.state.categories.findIndex((c) => c.id === data.id);
      if (idx === -1) throw new NotFoundException('Kategoriya topilmadi');
      const updated: Category = { ...this.state.categories[idx], ...data, id: data.id };
      this.state.categories[idx] = updated;
      this.logAudit(actor, 'UPDATE', 'Category', updated.id, updated.name.uz);
      this.persist();
      return updated;
    }
    const created: Category = { ...data, id: `cat-${randomUUID().slice(0, 8)}` };
    this.state.categories.push(created);
    this.logAudit(actor, 'CREATE', 'Category', created.id, created.name.uz);
    this.persist();
    return created;
  }

  deleteCategory(id: string, actor: string) {
    const used = this.state.products.some((p) => p.categoryId === id);
    if (used) {
      throw new BadRequestException('Ushbu kategoriyada mahsulotlar mavjud. Avval ularni boshqa kategoriyaga o‘tkazing.');
    }
    this.state.categories = this.state.categories.filter((c) => c.id !== id);
    this.logAudit(actor, 'DELETE', 'Category', id);
    this.persist();
    return { ok: true };
  }

  listBrands(includeInactive = false): Brand[] {
    return this.state.brands.filter((b) => includeInactive || b.active);
  }

  saveBrand(data: Omit<Brand, 'id'> & { id?: string }, actor: string): Brand {
    if (data.id) {
      const idx = this.state.brands.findIndex((b) => b.id === data.id);
      if (idx === -1) throw new NotFoundException('Brend topilmadi');
      const updated: Brand = { ...this.state.brands[idx], ...data, id: data.id };
      this.state.brands[idx] = updated;
      this.logAudit(actor, 'UPDATE', 'Brand', updated.id, updated.name);
      this.persist();
      return updated;
    }
    const created: Brand = { ...data, id: `br-${randomUUID().slice(0, 8)}` };
    this.state.brands.push(created);
    this.logAudit(actor, 'CREATE', 'Brand', created.id, created.name);
    this.persist();
    return created;
  }

  deleteBrand(id: string, actor: string) {
    this.state.brands = this.state.brands.filter((b) => b.id !== id);
    this.logAudit(actor, 'DELETE', 'Brand', id);
    this.persist();
    return { ok: true };
  }

  // ---------- Products & Typo-tolerant Search ----------

  listProducts(query: ProductQuery = {}): Product[] {
    let items = this.state.products.filter((p) => query.includeInactive || p.active);

    if (query.category) {
      const cat = this.state.categories.find(
        (c) => c.id === query.category || c.slug === query.category,
      );
      items = items.filter((p) => p.categoryId === (cat?.id ?? query.category));
    }

    if (query.brand) {
      const brandQuery = query.brand;
      const br = this.state.brands.find(
        (b) => b.id === brandQuery || b.slug === brandQuery.toLowerCase(),
      );
      items = items.filter((p) => p.brandId === (br?.id ?? brandQuery));
    }

    if (query.featured) items = items.filter((p) => p.isFeatured);
    if (query.hotDeal) items = items.filter((p) => p.isHotDeal);
    if (query.newArrival) items = items.filter((p) => p.isNewArrival);

    if (query.condition || query.minPrice !== undefined || query.maxPrice !== undefined || query.storage || query.ram || query.color) {
      items = items.filter((p) =>
        p.variants.some((v) => {
          if (!v.active && !query.includeInactive) return false;
          if (query.condition && v.condition !== query.condition) return false;
          if (query.minPrice !== undefined && v.price < query.minPrice) return false;
          if (query.maxPrice !== undefined && v.price > query.maxPrice) return false;
          if (query.storage && !(v.storage || '').toLowerCase().includes(query.storage.toLowerCase())) return false;
          if (query.ram && !(v.ram || '').toLowerCase().includes(query.ram.toLowerCase())) return false;
          if (query.color && !v.color.toLowerCase().includes(query.color.toLowerCase())) return false;
          return true;
        }),
      );
    }

    if (query.q && query.q.trim()) {
      const tokens = query.q.trim().toLowerCase().split(/\s+/);
      const scored = items
        .map((p) => {
          const brandName = this.state.brands.find((b) => b.id === p.brandId)?.name ?? '';
          const cat = this.state.categories.find((c) => c.id === p.categoryId);
          const haystack = [
            p.name.uz,
            p.name['uz-cyrl'],
            p.name.ru,
            p.shortDescription.uz,
            brandName,
            cat?.name.uz ?? '',
            cat?.name.ru ?? '',
            ...p.variants.map((v) => `${v.sku} ${v.color} ${v.storage ?? ''} ${v.ram ?? ''} ${v.condition}`),
          ]
            .join(' ')
            .toLowerCase();
          const words = haystack.split(/[^a-z0-9а-яёўқғҳ]+/i).filter(Boolean);

          let score = 0;
          for (const t of tokens) {
            if (haystack.includes(t)) {
              score += 10;
              if (p.name.uz.toLowerCase().includes(t)) score += 6;
            } else {
              const fuzzyMatch = words.some((w) => {
                if (Math.abs(w.length - t.length) > 2 || t.length < 3) return false;
                return levenshteinDistance(w, t) <= (t.length >= 6 ? 2 : 1);
              });
              if (fuzzyMatch) score += 4;
            }
          }
          return { p, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score);
      items = scored.map((x) => x.p);
      if (!query.sort) return items;
    }

    const minPrice = (p: Product) =>
      Math.min(...(p.variants.length ? p.variants.map((v) => v.price) : [0]));

    switch (query.sort) {
      case 'price_asc':
        return [...items].sort((a, b) => minPrice(a) - minPrice(b));
      case 'price_desc':
        return [...items].sort((a, b) => minPrice(b) - minPrice(a));
      case 'newest':
        return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      case 'rating':
        return [...items].sort((a, b) => b.rating - a.rating);
      default:
        return [...items].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
  }

  getProductBySlugOrId(slugOrId: string): Product {
    const product = this.state.products.find(
      (p) => p.slug === slugOrId || p.id === slugOrId,
    );
    if (!product) throw new NotFoundException('Mahsulot topilmadi');
    return product;
  }

  saveProduct(
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount' | 'variants'> & {
      id?: string;
      variants: Array<Omit<ProductVariant, 'id' | 'productId'> & { id?: string }>;
    },
    actor: string,
  ): Product {
    const now = new Date().toISOString();
    const id = data.id || `prod-${randomUUID().slice(0, 8)}`;

    const duplicateSlug = this.state.products.find((p) => p.slug === data.slug && p.id !== id);
    if (duplicateSlug) {
      throw new BadRequestException('Bunday slug allaqachon mavjud');
    }

    const variants: ProductVariant[] = data.variants.map((v) => ({
      ...v,
      id: v.id || `var-${randomUUID().slice(0, 8)}`,
      productId: id,
    }));

    if (data.id) {
      const idx = this.state.products.findIndex((p) => p.id === data.id);
      if (idx === -1) throw new NotFoundException('Mahsulot topilmadi');
      const existing = this.state.products[idx];
      const updated: Product = {
        ...existing,
        ...data,
        id,
        variants,
        updatedAt: now,
      };
      this.state.products[idx] = updated;
      this.logAudit(actor, 'UPDATE', 'Product', id, updated.name.uz);
      this.persist();
      return updated;
    }

    const created: Product = {
      ...data,
      id,
      variants,
      rating: 5.0,
      reviewCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.state.products.unshift(created);
    this.logAudit(actor, 'CREATE', 'Product', id, created.name.uz);
    this.persist();
    return created;
  }

  deleteProduct(id: string, actor: string) {
    const exists = this.state.products.some((p) => p.id === id);
    if (!exists) throw new NotFoundException('Mahsulot topilmadi');
    this.state.products = this.state.products.filter((p) => p.id !== id);
    this.logAudit(actor, 'DELETE', 'Product', id);
    this.persist();
    return { ok: true };
  }

  // ---------- IMEI / Serial Numbers ----------

  listSerials(filter?: { variantId?: string; status?: SerialStatus }): Array<SerialItem & { productName?: string; variantLabel?: string; sku?: string }> {
    return this.state.serials
      .filter((s) => (!filter?.variantId || s.variantId === filter.variantId) && (!filter?.status || s.status === filter.status))
      .map((s) => {
        const prod = this.state.products.find((p) => p.variants.some((v) => v.id === s.variantId));
        const variant = prod?.variants.find((v) => v.id === s.variantId);
        return {
          ...s,
          productName: prod?.name.uz,
          variantLabel: variant ? `${variant.color}${variant.storage ? ` · ${variant.storage}` : ''}` : undefined,
          sku: variant?.sku,
        };
      });
  }

  addSerial(data: { variantId: string; imeiOrSerial: string; note?: string }, actor: string): SerialItem {
    const exists = this.state.serials.find(
      (s) => s.imeiOrSerial.toLowerCase() === data.imeiOrSerial.toLowerCase(),
    );
    if (exists) throw new BadRequestException('Bu IMEI / seriya raqam bazada mavjud');
    const created: SerialItem = {
      id: `ser-${randomUUID().slice(0, 8)}`,
      variantId: data.variantId,
      imeiOrSerial: data.imeiOrSerial.trim(),
      status: 'IN_STOCK',
      note: data.note,
      createdAt: new Date().toISOString(),
    };
    this.state.serials.unshift(created);
    this.logAudit(actor, 'CREATE', 'SerialItem', created.id, created.imeiOrSerial);
    this.persist();
    return created;
  }

  updateSerialStatus(id: string, status: SerialStatus, actor: string): SerialItem {
    const item = this.state.serials.find((s) => s.id === id);
    if (!item) throw new NotFoundException('IMEI / seriya raqam topilmadi');
    item.status = status;
    this.logAudit(actor, 'UPDATE', 'SerialItem', id, `Holati -> ${status}`);
    this.persist();
    return item;
  }

  deleteSerial(id: string, actor: string) {
    this.state.serials = this.state.serials.filter((s) => s.id !== id);
    this.logAudit(actor, 'DELETE', 'SerialItem', id);
    this.persist();
    return { ok: true };
  }

  // ---------- Installment Plans & Promo Codes ----------

  listInstallmentPlans(includeInactive = false): InstallmentPlan[] {
    return this.state.installmentPlans
      .filter((p) => includeInactive || p.active)
      .sort((a, b) => a.months - b.months);
  }

  saveInstallmentPlan(data: Omit<InstallmentPlan, 'id'> & { id?: string }, actor: string): InstallmentPlan {
    if (data.id) {
      const idx = this.state.installmentPlans.findIndex((p) => p.id === data.id);
      if (idx === -1) throw new NotFoundException('Nasiya rejasi topilmadi');
      const updated: InstallmentPlan = { ...this.state.installmentPlans[idx], ...data, id: data.id };
      this.state.installmentPlans[idx] = updated;
      this.logAudit(actor, 'UPDATE', 'InstallmentPlan', updated.id, `${updated.provider} ${updated.months} oy`);
      this.persist();
      return updated;
    }
    const created: InstallmentPlan = { ...data, id: `inst-${randomUUID().slice(0, 8)}` };
    this.state.installmentPlans.push(created);
    this.logAudit(actor, 'CREATE', 'InstallmentPlan', created.id, `${created.provider} ${created.months} oy`);
    this.persist();
    return created;
  }

  deleteInstallmentPlan(id: string, actor: string) {
    this.state.installmentPlans = this.state.installmentPlans.filter((p) => p.id !== id);
    this.logAudit(actor, 'DELETE', 'InstallmentPlan', id);
    this.persist();
    return { ok: true };
  }

  listPromoCodes(): PromoCode[] {
    return this.state.promoCodes;
  }

  savePromoCode(data: Omit<PromoCode, 'id' | 'usedCount'> & { id?: string; usedCount?: number }, actor: string): PromoCode {
    const code = data.code.trim().toUpperCase();
    if (data.id) {
      const idx = this.state.promoCodes.findIndex((p) => p.id === data.id);
      if (idx === -1) throw new NotFoundException('Promo-kod topilmadi');
      const updated: PromoCode = { ...this.state.promoCodes[idx], ...data, code, id: data.id };
      this.state.promoCodes[idx] = updated;
      this.logAudit(actor, 'UPDATE', 'PromoCode', updated.id, code);
      this.persist();
      return updated;
    }
    if (this.state.promoCodes.some((p) => p.code === code)) {
      throw new BadRequestException('Bunday promo-kod mavjud');
    }
    const created: PromoCode = {
      ...data,
      code,
      usedCount: data.usedCount ?? 0,
      id: `pr-${randomUUID().slice(0, 8)}`,
    };
    this.state.promoCodes.unshift(created);
    this.logAudit(actor, 'CREATE', 'PromoCode', created.id, code);
    this.persist();
    return created;
  }

  deletePromoCode(id: string, actor: string) {
    this.state.promoCodes = this.state.promoCodes.filter((p) => p.id !== id);
    this.logAudit(actor, 'DELETE', 'PromoCode', id);
    this.persist();
    return { ok: true };
  }

  validatePromoCode(rawCode: string, subtotal: number): { valid: boolean; discount: number; promo?: PromoCode; message?: string } {
    const code = rawCode.trim().toUpperCase();
    const promo = this.state.promoCodes.find((p) => p.code === code && p.active);
    if (!promo) return { valid: false, discount: 0, message: 'Promo-kod topilmadi' };
    if (promo.expiresAt && new Date(promo.expiresAt).getTime() < Date.now()) {
      return { valid: false, discount: 0, message: 'Promo-kod muddati tugagan' };
    }
    if (promo.usedCount >= promo.maxUses) {
      return { valid: false, discount: 0, message: 'Promo-kod limiti tugagan' };
    }
    if (subtotal < promo.minOrder) {
      return {
        valid: false,
        discount: 0,
        message: `Minimal buyurtma summasi: ${promo.minOrder.toLocaleString('ru-RU')} so‘m`,
      };
    }
    const discount =
      promo.type === 'PERCENT'
        ? Math.round((subtotal * promo.value) / 100)
        : Math.min(subtotal, promo.value);
    return { valid: true, discount, promo };
  }

  // ---------- Orders & Warranty ----------

  listOrders(status?: OrderStatus): Order[] {
    return [...this.state.orders]
      .filter((o) => !status || o.status === status)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getOrderByNumber(orderNumber: string, phone?: string): Order {
    const norm = orderNumber.trim().toUpperCase();
    const order = this.state.orders.find((o) => o.orderNumber.toUpperCase() === norm || o.id === orderNumber);
    if (!order) throw new NotFoundException('Buyurtma topilmadi');
    if (phone) {
      const cleanReq = phone.replace(/\D/g, '');
      const cleanOrd = order.customerPhone.replace(/\D/g, '');
      if (cleanReq.slice(-9) !== cleanOrd.slice(-9)) {
        throw new NotFoundException('Buyurtma raqami yoki telefon noto‘g‘ri');
      }
    }
    return order;
  }

  createOrder(
    input: {
      customerName: string;
      customerPhone: string;
      deliveryType: Order['deliveryType'];
      address?: string;
      landmark?: string;
      lat?: number;
      lng?: number;
      paymentMethod: Order['paymentMethod'];
      installmentPlanId?: string;
      promoCode?: string;
      comment?: string;
      items: Array<{ productId: string; variantId: string; quantity: number }>;
    },
    customerId?: string,
  ): Order {
    const now = new Date().toISOString();
    const orderItems: OrderItem[] = [];
    let subtotal = 0;

    for (const reqItem of input.items) {
      const product = this.state.products.find((p) => p.id === reqItem.productId && p.active);
      if (!product) throw new BadRequestException('Tanlangan mahsulot topilmadi');
      const variant = product.variants.find((v) => v.id === reqItem.variantId && v.active);
      if (!variant) throw new BadRequestException('Tanlangan variant topilmadi');
      if (variant.stock < reqItem.quantity) {
        throw new BadRequestException(`${product.name.uz} (${variant.color}) skladda yetarli emas`);
      }
      variant.stock -= reqItem.quantity;

      const totalPrice = variant.price * reqItem.quantity;
      subtotal += totalPrice;

      orderItems.push({
        id: `oi-${randomUUID().slice(0, 8)}`,
        productId: product.id,
        variantId: variant.id,
        productName: product.name.uz,
        variantLabel: [variant.color, variant.storage, variant.ram, variant.condition === 'NEW' ? 'Yangi' : variant.condition === 'OPEN_BOX' ? 'Open-box' : 'B/U']
          .filter(Boolean)
          .join(' · '),
        sku: variant.sku,
        image: product.images[0] || '/images/iphone-16-pro.jpg',
        unitPrice: variant.price,
        quantity: reqItem.quantity,
        totalPrice,
        warrantyMonths: product.warrantyMonths,
      });
    }

    let discount = 0;
    let appliedPromo: string | undefined;
    if (input.promoCode && input.promoCode.trim()) {
      const check = this.validatePromoCode(input.promoCode, subtotal);
      if (check.valid && check.promo) {
        discount = check.discount;
        appliedPromo = check.promo.code;
        check.promo.usedCount += 1;
      }
    }

    const del = this.state.settings.delivery;
    const afterDiscount = Math.max(0, subtotal - discount);
    const deliveryFee =
      input.deliveryType === 'PICKUP'
        ? 0
        : input.deliveryType === 'REGION_COURIER'
          ? del.regionCourierFee
          : afterDiscount >= del.freeDeliveryThreshold
            ? 0
            : del.termizExpressFee;

    const total = afterDiscount + deliveryFee;

    let installmentProvider: string | undefined;
    let installmentMonths: number | undefined;
    let monthlyPayment: number | undefined;

    if (input.paymentMethod === 'INSTALLMENT') {
      const plan =
        this.state.installmentPlans.find((p) => p.id === input.installmentPlanId && p.active) ||
        this.state.installmentPlans.find((p) => p.active);
      if (plan) {
        const calc = calculateInstallmentMonthly(total, plan.months, plan.markupPercent, plan.downPaymentPercent);
        installmentProvider = plan.provider;
        installmentMonths = plan.months;
        monthlyPayment = calc.monthly;
      }
    }

    const seq = this.state.orderSeq++;
    const orderNumber = `UNB-${new Date().getFullYear()}-${seq}`;
    const order: Order = {
      id: `ord-${seq}`,
      orderNumber,
      customerId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      status: 'NEW',
      deliveryType: input.deliveryType,
      address: input.address,
      landmark: input.landmark,
      lat: input.lat,
      lng: input.lng,
      paymentMethod: input.paymentMethod,
      paymentStatus: 'PENDING',
      installmentProvider,
      installmentMonths,
      monthlyPayment,
      promoCode: appliedPromo,
      subtotal,
      discount,
      deliveryFee,
      total,
      comment: input.comment,
      items: orderItems,
      timeline: [{ status: 'NEW', at: now, note: 'Veb-saytdan buyurtma yaratildi' }],
      createdAt: now,
      updatedAt: now,
    };

    this.state.orders.unshift(order);
    this.logAudit(input.customerPhone, 'CREATE', 'Order', order.id, `${orderNumber} · ${total}`);
    this.persist();
    return order;
  }

  updateOrderStatus(
    id: string,
    patch: {
      status: OrderStatus;
      note?: string;
      courierName?: string;
      courierPhone?: string;
      paymentStatus?: Order['paymentStatus'];
    },
    actor: string,
  ): Order {
    const order = this.state.orders.find((o) => o.id === id || o.orderNumber === id);
    if (!order) throw new NotFoundException('Buyurtma topilmadi');
    const now = new Date().toISOString();
    order.status = patch.status;
    if (patch.courierName !== undefined) order.courierName = patch.courierName;
    if (patch.courierPhone !== undefined) order.courierPhone = patch.courierPhone;
    if (patch.paymentStatus !== undefined) order.paymentStatus = patch.paymentStatus;
    order.timeline.push({ status: patch.status, at: now, note: patch.note, actor });
    order.updatedAt = now;
    this.logAudit(actor, 'UPDATE', 'Order', order.id, `${order.orderNumber} -> ${patch.status}`);
    this.persist();
    return order;
  }

  assignSerialToOrderItem(orderId: string, orderItemId: string, imeiOrSerial: string, actor: string): Order {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (!order) throw new NotFoundException('Buyurtma topilmadi');
    const item = order.items.find((i) => i.id === orderItemId);
    if (!item) throw new NotFoundException('Buyurtma pozitsiyasi topilmadi');

    const cleanSerial = imeiOrSerial.trim();
    const warrantyExpires = new Date();
    warrantyExpires.setMonth(warrantyExpires.getMonth() + (item.warrantyMonths || 12));

    let serial = this.state.serials.find((s) => s.imeiOrSerial.toLowerCase() === cleanSerial.toLowerCase());
    if (!serial) {
      serial = {
        id: `ser-${randomUUID().slice(0, 8)}`,
        variantId: item.variantId,
        imeiOrSerial: cleanSerial,
        status: 'SOLD',
        orderId: order.id,
        orderItemId: item.id,
        warrantyExpiresAt: warrantyExpires.toISOString(),
        createdAt: new Date().toISOString(),
      };
      this.state.serials.unshift(serial);
    } else {
      serial.status = 'SOLD';
      serial.orderId = order.id;
      serial.orderItemId = item.id;
      serial.warrantyExpiresAt = warrantyExpires.toISOString();
    }

    item.assignedSerial = cleanSerial;
    item.warrantyExpiresAt = warrantyExpires.toISOString();
    order.updatedAt = new Date().toISOString();
    this.logAudit(actor, 'ASSIGN_IMEI', 'Order', order.id, `${item.productName}: ${cleanSerial}`);
    this.persist();
    return order;
  }

  // ---------- Users ----------

  findUserByPhone(phone: string): StoredUser | undefined {
    return this.state.users.find((u) => u.phone === phone);
  }

  findUserById(id: string): StoredUser | undefined {
    return this.state.users.find((u) => u.id === id);
  }

  upsertCustomer(phone: string, fullName?: string): StoredUser {
    let user = this.findUserByPhone(phone);
    if (!user) {
      user = {
        id: `usr-${randomUUID().slice(0, 8)}`,
        phone,
        fullName: fullName?.trim() || 'Mijoz',
        role: 'CUSTOMER',
        createdAt: new Date().toISOString(),
      };
      this.state.users.push(user);
      this.persist();
    } else if (fullName?.trim() && user.fullName === 'Mijoz') {
      user.fullName = fullName.trim();
      this.persist();
    }
    return user;
  }

  listUsers(): User[] {
    return this.state.users.map(({ passwordHash: _, ...rest }) => rest);
  }

  updateUserRole(userId: string, role: UserRole, actor: string): User {
    const user = this.state.users.find((u) => u.id === userId);
    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
    user.role = role;
    this.logAudit(actor, 'UPDATE', 'User', userId, `Rol -> ${role}`);
    this.persist();
    const { passwordHash: _, ...rest } = user;
    return rest;
  }

  listAuditLogs(): AuditLog[] {
    return this.state.auditLogs.slice(0, 100);
  }

  // ---------- Customer Contact Inquiries ----------

  createInquiry(input: { name: string; phone: string; topic?: string; message?: string }): CustomerInquiry {
    const now = new Date().toISOString();
    const created: CustomerInquiry = {
      id: `inq-${randomUUID().slice(0, 8)}`,
      name: input.name,
      phone: input.phone,
      topic: input.topic || 'Umumiy savol',
      message: input.message || '',
      status: 'NEW',
      createdAt: now,
      updatedAt: now,
    };
    this.state.inquiries.unshift(created);
    this.logAudit(input.phone, 'CREATE', 'Inquiry', created.id, `${input.name} — ${created.topic}`);
    this.persist();
    return created;
  }

  listInquiries(status?: InquiryStatus): CustomerInquiry[] {
    return [...(this.state.inquiries || [])]
      .filter((i) => !status || i.status === status)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  updateInquiryStatus(id: string, status: InquiryStatus, actor: string): CustomerInquiry {
    const item = this.state.inquiries.find((i) => i.id === id);
    if (!item) throw new NotFoundException('Murojaat topilmadi');
    item.status = status;
    item.updatedAt = new Date().toISOString();
    this.logAudit(actor, 'UPDATE', 'Inquiry', id, `Holati -> ${status}`);
    this.persist();
    return item;
  }

  deleteInquiry(id: string, actor: string) {
    this.state.inquiries = this.state.inquiries.filter((i) => i.id !== id);
    this.logAudit(actor, 'DELETE', 'Inquiry', id);
    this.persist();
    return { ok: true };
  }

  // ---------- Analytics ----------

  getDashboardStats(): DashboardStats {
    const validOrders = this.state.orders.filter((o) => o.status !== 'CANCELLED');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = this.state.orders.length;
    const pendingOrders = this.state.orders.filter((o) => ['NEW', 'CONFIRMED', 'PACKING'].includes(o.status)).length;
    const deliveredOrders = this.state.orders.filter((o) => o.status === 'DELIVERED').length;
    const averageOrderValue = validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0;

    const ordersByStatus: Record<OrderStatus, number> = {
      NEW: 0,
      CONFIRMED: 0,
      PACKING: 0,
      COURIER: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    for (const o of this.state.orders) {
      ordersByStatus[o.status] += 1;
    }

    const lowStockVariants = this.state.products.reduce(
      (count, p) => count + p.variants.filter((v) => v.active && v.stock <= 2).length,
      0,
    );
    const serialsInStock = this.state.serials.filter((s) => s.status === 'IN_STOCK').length;

    const revenueMap = new Map<string, { revenue: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
      revenueMap.set(d, { revenue: 0, orders: 0 });
    }
    for (const o of validOrders) {
      const d = o.createdAt.slice(0, 10);
      const entry = revenueMap.get(d);
      if (entry) {
        entry.revenue += o.total;
        entry.orders += 1;
      }
    }

    const productSales = new Map<string, { productId: string; name: string; sold: number; revenue: number }>();
    for (const o of validOrders) {
      for (const item of o.items) {
        const cur = productSales.get(item.productId) || {
          productId: item.productId,
          name: item.productName,
          sold: 0,
          revenue: 0,
        };
        cur.sold += item.quantity;
        cur.revenue += item.totalPrice;
        productSales.set(item.productId, cur);
      }
    }

    return {
      totalRevenue,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      averageOrderValue,
      totalProducts: this.state.products.length,
      lowStockVariants,
      serialsInStock,
      ordersByStatus,
      revenueByDay: Array.from(revenueMap.entries()).map(([date, val]) => ({
        date,
        revenue: val.revenue,
        orders: val.orders,
      })),
      topProducts: Array.from(productSales.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    };
  }
}
