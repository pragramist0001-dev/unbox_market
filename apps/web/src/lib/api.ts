import { Locale } from '@unbox/types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const authToken =
    token ?? (typeof window !== 'undefined' ? window.localStorage.getItem('unbox_token') ?? undefined : undefined);

  const isFormData = typeof FormData !== 'undefined' && rest.body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = `Xatolik (${res.status})`;
    try {
      const err = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(err.message)) message = err.message.join(', ');
      else if (err.message) message = err.message;
    } catch {
      // keep default
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const dict = {
  uz: {
    searchPlaceholder: 'iPhone 16, MacBook M3, 256 GB, RTX...',
    catalog: 'Katalog',
    allProducts: 'Barcha mahsulotlar',
    trackOrder: 'Buyurtma kuzatuvi',
    adminPanel: 'Admin',
    cart: 'Savat',
    login: 'Kirish',
    logout: 'Chiqish',
    hotDeals: 'Qaynoq takliflar',
    featured: 'Tavsiya etilganlar',
    newArrivals: 'Yangi kelganlar',
    installmentTitle: 'O‘zingizga qulay muddatli to‘lov',
    installmentSub: 'Boshlang‘ich to‘lovsiz, pasport orqali 15 daqiqada rasmiylashtiring.',
    fromMonthly: 'oyiga',
    inStock: 'Mavjud',
    outOfStock: 'Tugagan',
    addToCart: 'Savatga qo‘shish',
    addedToCart: 'Savatga qo‘shildi',
    buyNow: 'Tezkor xarid',
    warranty: 'Rasmiy kafolat',
    deliveryFast: 'Termizda 90 daqiqada',
    imeiVerified: 'UzIMEI tayyor',
    tradeIn: 'Qulay nasiya',
    pickup: 'Do‘kondan olib ketish',
    termizStore: 'Termiz Flagship do‘koni',
    viewAll: 'Barchasini ko‘rish',
    conditionNew: 'Yangi',
    conditionOpenBox: 'Open-box',
    conditionUsed: 'B/U',
    checkout: 'Buyurtma berish',
    emptyCart: 'Savat hozircha bo‘sh',
    total: 'Jami',
    subtotal: 'Mahsulotlar',
    discount: 'Chegirma',
    deliveryFee: 'Yetkazib berish',
    free: 'Bepul',
  },
  'uz-cyrl': {
    searchPlaceholder: 'iPhone 16, MacBook M3, 256 GB, RTX...',
    catalog: 'Каталог',
    allProducts: 'Барча маҳсулотлар',
    trackOrder: 'Буюртма кузатуви',
    adminPanel: 'Админ',
    cart: 'Сават',
    login: 'Кириш',
    logout: 'Чиқиш',
    hotDeals: 'Қайноқ таклифлар',
    featured: 'Тавсия этилганлар',
    newArrivals: 'Янги келганлар',
    installmentTitle: 'Ўзингизга қулай муддатли тўлов',
    installmentSub: 'Бошланғич тўловсиз, паспорт орқали 15 дақиқада расмийлаштиринг.',
    fromMonthly: 'ойига',
    inStock: 'Мавжуд',
    outOfStock: 'Тугаган',
    addToCart: 'Саватга қўшиш',
    addedToCart: 'Саватга қўшилди',
    buyNow: 'Тезкор харид',
    warranty: 'Расмий кафолат',
    deliveryFast: 'Термизда 90 дақиқада',
    imeiVerified: 'UzIMEI тайёр',
    tradeIn: 'Қулай насия',
    pickup: 'Дўкондан олиб кетиш',
    termizStore: 'Термиз Flagship дўкони',
    viewAll: 'Барчасини кўриш',
    conditionNew: 'Янги',
    conditionOpenBox: 'Open-box',
    conditionUsed: 'Б/У',
    checkout: 'Буюртма бериш',
    emptyCart: 'Сават ҳозирча бўш',
    total: 'Жами',
    subtotal: 'Маҳсулотлар',
    discount: 'Чегирма',
    deliveryFee: 'Етказиб бериш',
    free: 'Бепул',
  },
  ru: {
    searchPlaceholder: 'iPhone 16, MacBook M3, 256 GB, RTX...',
    catalog: 'Каталог',
    allProducts: 'Все товары',
    trackOrder: 'Отследить заказ',
    adminPanel: 'Админ',
    cart: 'Корзина',
    login: 'Войти',
    logout: 'Выйти',
    hotDeals: 'Горячие предложения',
    featured: 'Рекомендуем',
    newArrivals: 'Новинки',
    installmentTitle: 'Удобная рассрочка до 24 месяцев',
    installmentSub: 'Оформление за 15 минут без первоначального взноса по паспорту.',
    fromMonthly: 'в мес',
    inStock: 'В наличии',
    outOfStock: 'Нет в наличии',
    addToCart: 'В корзину',
    addedToCart: 'Добавлено',
    buyNow: 'Быстрый заказ',
    warranty: 'Официальная гарантия',
    deliveryFast: 'По Термезу за 90 мин',
    imeiVerified: 'UzIMEI готов',
    tradeIn: 'Рассрочка',
    pickup: 'Самовывоз из магазина',
    termizStore: 'Флагманский магазин в Термезе',
    viewAll: 'Смотреть все',
    conditionNew: 'Новый',
    conditionOpenBox: 'Open-box',
    conditionUsed: 'Б/У',
    checkout: 'Оформить заказ',
    emptyCart: 'Корзина пока пуста',
    total: 'Итого',
    subtotal: 'Товары',
    discount: 'Скидка',
    deliveryFee: 'Доставка',
    free: 'Бесплатно',
  },
} satisfies Record<Locale, Record<string, string>>;

export function t(locale: Locale, key: keyof typeof dict.uz): string {
  return dict[locale]?.[key] || dict.uz[key];
}

export function conditionLabel(condition: string, locale: Locale): string {
  if (condition === 'OPEN_BOX') return t(locale, 'conditionOpenBox');
  if (condition === 'USED') return t(locale, 'conditionUsed');
  return t(locale, 'conditionNew');
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; tone: 'info' | 'warning' | 'accent' | 'success' | 'danger' | 'neutral' }
> = {
  NEW: { label: 'Yangi', tone: 'info' },
  CONFIRMED: { label: 'Tasdiqlandi', tone: 'accent' },
  PACKING: { label: 'Qadoqlanmoqda', tone: 'warning' },
  COURIER: { label: 'Kuryerda', tone: 'warning' },
  DELIVERED: { label: 'Yetkazildi', tone: 'success' },
  CANCELLED: { label: 'Bekor qilindi', tone: 'danger' },
};
