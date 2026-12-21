# Unbox Marketplace — Termiz

Termiz shahrida telefon, noutbuk, smart-soat va texnika savdosi uchun zamonaviy, yuqori yuklamaga chidamli va xavfsiz Full-Stack Marketplace monorepo loyihasi.

## Arxitektura

```text
unbox-marketplace/
├── apps/
│   ├── web/              # Next.js 15 (App Router) — Mijozlar storefront + /admin boshqaruv paneli (port 3000)
│   ├── admin/            # Next.js 15 — Alohida Admin portal entry/redirect (port 3001)
│   └── api/              # NestJS (TypeScript) — REST API (Swagger /docs) + Socket.io WebSocket (port 4000)
├── packages/
│   ├── db/               # PostgreSQL Prisma schema, migratsiya va seed
│   ├── ui/               # Umumiy React UI komponentlar (Tailwind)
│   └── types/            # Umumiy TypeScript tiplari, Zod validatsiya va nasiya kalkulyatori
├── docker/               # Multi-stage Dockerfile lar, docker-compose, Nginx, Prometheus, Loki, Backup/UFW
├── .github/workflows/    # CI/CD (Gitleaks, Semgrep, npm audit, Trivy, GHCR)
└── k6/load-test.js       # Yuklama testi ssenariysi
```

## Tezkor ishga tushirish (Lokal)

```bash
npm install
npm run build --workspace=@unbox/types
npm run build --workspace=@unbox/ui
npm run dev
```

Ishga tushgandan so‘ng:
- **Do‘kon (Storefront):** `http://localhost:3000`
- **Admin panel (`/admin`):** `http://localhost:3000/admin`
- **Admin kirish (demo):** `+998901234567` / `unbox2026`
- **API & Swagger hujjatlari:** `http://localhost:4000/docs`
- **Prometheus metrikalari:** `http://localhost:4000/metrics`

## Production (Docker Compose)

```bash
cp .env.example .env
# .env ichidagi maxfiy kalitlarni o‘zgartiring
docker compose -f docker/docker-compose.yml up -d --build
```

Xizmatlar:
- `postgres` (16-alpine), `redis` (7-alpine), `meilisearch` (v1.12), `minio` (S3)
- `api` (non-root `unbox`), `web` (non-root `nextjs`), `nginx` (rate limit + security headers + WebSocket)
- `prometheus`, `grafana`, `loki`

## `/admin` orqali nimalarni boshqarish mumkin?

- **Dashboard:** Tushum, buyurtmalar, o‘rtacha chek, skladdagi IMEI soni, 7 kunlik diagramma, eng ko‘p sotilganlar
- **Buyurtmalar:** Status o‘zgartirish (`Yangi → Tasdiqlandi → Qadoqlanmoqda → Kuryerda → Yetkazildi`), IMEI/seriya raqam biriktirish va elektron kafolat muddati
- **Mahsulotlar va Variantlar (SKU):** CRUD, rasm yuklash, rang/xotira/RAM/holat (`Yangi` / `Open-box` / `B/U`), narx/chegirma/qoldiq
- **Sklad & IMEI:** Har bir qurilmaning noyob seriya raqamini kuzatish
- **Kategoriyalar & Brendlar:** 3 tilda CRUD
- **Bannerlar:** Hero va Promo bannerlarini tahrirlash
- **Nasiya & Promo:** Uzum/Alif/Anorbank muddatli to‘lov rejalari va promo-kodlar
- **Sayt sozlamalari (CMS):** Brend nomi, e‘lon lentasi, Termiz manzil/telefon/Telegram/xarita, yetkazib berish tariflari, bepul yetkazish chegarasi, bosh sahifa seksiyalari va to‘lov tizimlari
