'use client';

import { Button } from '@unbox/ui';
import { CheckCircle2, MapPin, ShieldCheck, Store, Truck } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  DeliveryType,
  Order,
  PaymentMethod,
  calculateInstallmentMonthly,
  formatUZS,
  pickLocale,
} from '@unbox/types';
import { StoreShell, useBootstrap } from '@/components/store-shell';
import { apiFetch, t } from '@/lib/api';
import { useAppStore, useCartStore } from '@/lib/store';

function CheckoutContent() {
  const locale = useAppStore((s) => s.locale);
  const showToast = useAppStore((s) => s.showToast);
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const { data: bootstrap } = useBootstrap();

  const [customerName, setCustomerName] = React.useState('');
  const [customerPhone, setCustomerPhone] = React.useState('+998');
  const [deliveryType, setDeliveryType] = React.useState<DeliveryType>('TERMIZ_EXPRESS');
  const [address, setAddress] = React.useState('');
  const [landmark, setLandmark] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>('PAYME');
  const [installmentPlanId, setInstallmentPlanId] = React.useState('');
  const [promoCode, setPromoCode] = React.useState('');
  const [promoDiscount, setPromoDiscount] = React.useState(0);
  const [promoMsg, setPromoMsg] = React.useState('');
  const [comment, setComment] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [createdOrder, setCreatedOrder] = React.useState<Order | null>(null);

  const plans = bootstrap?.installmentPlans || [];
  React.useEffect(() => {
    if (plans.length && !installmentPlanId) {
      setInstallmentPlanId((plans.find((p) => p.months === 12) || plans[0]).id);
    }
  }, [plans, installmentPlanId]);

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const del = bootstrap?.settings.delivery;
  const afterDiscount = Math.max(0, subtotal - promoDiscount);
  const deliveryFee =
    deliveryType === 'PICKUP'
      ? 0
      : deliveryType === 'REGION_COURIER'
        ? del?.regionCourierFee ?? 50000
        : afterDiscount >= (del?.freeDeliveryThreshold ?? 5000000)
          ? 0
          : del?.termizExpressFee ?? 25000;
  const total = afterDiscount + deliveryFee;

  const selectedPlan = plans.find((p) => p.id === installmentPlanId) || plans[0];
  const monthlyEstimate = selectedPlan
    ? calculateInstallmentMonthly(
        total,
        selectedPlan.months,
        selectedPlan.markupPercent,
        selectedPlan.downPaymentPercent,
      ).monthly
    : 0;

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await apiFetch<{ valid: boolean; discount: number; message?: string }>(
        '/catalog/promo/validate',
        { method: 'POST', body: JSON.stringify({ code: promoCode, subtotal }) },
      );
      if (res.valid) {
        setPromoDiscount(res.discount);
        setPromoMsg(`Chegirma qo‘llandi: -${formatUZS(res.discount)}`);
      } else {
        setPromoDiscount(0);
        setPromoMsg(res.message || 'Promo-kod yaroqsiz');
      }
    } catch (err) {
      setPromoMsg(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const order = await apiFetch<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerPhone,
          deliveryType,
          address: deliveryType === 'PICKUP' ? undefined : address,
          landmark,
          paymentMethod,
          installmentPlanId: paymentMethod === 'INSTALLMENT' ? installmentPlanId : undefined,
          promoCode: promoDiscount > 0 ? promoCode : undefined,
          comment,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      setCreatedOrder(order);
      clearCart();
      showToast(`Buyurtma qabul qilindi: ${order.orderNumber}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Buyurtma yuborilmadi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECFDF3] text-[#027A48]">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#121316]">
          Buyurtmangiz qabul qilindi!
        </h1>
        <p className="mt-2 text-sm text-[#52525B]">
          Menejerimiz tez orada <span className="font-semibold text-[#121316]">{createdOrder.customerPhone}</span> raqamiga bog‘lanadi.
        </p>
        <div className="mt-6 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-6 text-left">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
            <span className="text-xs font-semibold text-[#71717A]">Buyurtma raqami</span>
            <span className="font-mono text-base font-bold text-[#121316]">{createdOrder.orderNumber}</span>
          </div>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">To‘lov turi</span>
              <span className="font-semibold">{createdOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Jami summa</span>
              <span className="font-bold tabular">{formatUZS(createdOrder.total)}</span>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/orders?code=${createdOrder.orderNumber}`}>
            <Button variant="primary">Buyurtmani kuzatish</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Bosh sahifaga qaytish</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#121316]">{t(locale, 'emptyCart')}</h1>
        <Link href="/catalog" className="mt-5 inline-block">
          <Button variant="primary">{t(locale, 'catalog')}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[#121316]">
        Buyurtmani rasmiylashtirish
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Contact */}
          <div className="rounded-2xl border border-[#ECECEE] bg-white p-6">
            <h2 className="text-base font-bold text-[#121316]">1. Mijoz ma‘lumotlari</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#52525B]">Ism va familiya *</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masalan: Azizbek Karimov"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm focus:border-[#121316] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#52525B]">Telefon raqam *</label>
                <input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+998901234567"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 font-mono text-sm focus:border-[#121316] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Delivery */}
          <div className="rounded-2xl border border-[#ECECEE] bg-white p-6">
            <h2 className="text-base font-bold text-[#121316]">2. Yetkazib berish usuli</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { id: 'TERMIZ_EXPRESS', label: 'Termiz Express', sub: '90 daqiqada kuryer', icon: Truck },
                { id: 'PICKUP', label: 'Do‘kondan olish', sub: 'Bepul · Markaz', icon: Store },
                { id: 'REGION_COURIER', label: 'Viloyat bo‘ylab', sub: '1–2 ish kuni', icon: MapPin },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = deliveryType === opt.id;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setDeliveryType(opt.id as DeliveryType)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active ? 'border-[#121316] bg-[#FAFAFA] ring-1 ring-[#121316]' : 'border-[#E4E4E7]'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-[#F5A623]" />
                    <p className="mt-2 text-sm font-bold text-[#121316]">{opt.label}</p>
                    <p className="text-[11px] text-[#6B7280]">{opt.sub}</p>
                  </button>
                );
              })}
            </div>

            {deliveryType === 'PICKUP' ? (
              <p className="mt-4 rounded-xl bg-[#F4F4F5] p-3 text-xs text-[#3F3F46]">
                Manzil: {bootstrap ? pickLocale(bootstrap.settings.delivery.pickupAddress, locale) : 'Termiz sh., Alisher Navoiy 12A'}
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ko‘cha, uy, xonadon"
                  className="h-11 rounded-xl border border-[#E4E4E7] px-3.5 text-sm focus:border-[#121316] focus:outline-none"
                />
                <input
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Mo‘ljal (ixtiyoriy)"
                  className="h-11 rounded-xl border border-[#E4E4E7] px-3.5 text-sm focus:border-[#121316] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="rounded-2xl border border-[#ECECEE] bg-white p-6">
            <h2 className="text-base font-bold text-[#121316]">3. To‘lov usuli</h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {(['PAYME', 'CLICK', 'UZUM', 'INSTALLMENT', 'CASH'] as PaymentMethod[]).map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    paymentMethod === m
                      ? 'border-[#121316] bg-[#121316] text-white'
                      : 'border-[#E4E4E7] text-[#3F3F46] hover:border-[#121316]'
                  }`}
                >
                  {m === 'INSTALLMENT' ? 'Nasiya' : m === 'CASH' ? 'Naqd' : m}
                </button>
              ))}
            </div>

            {paymentMethod === 'INSTALLMENT' && plans.length > 0 && (
              <div className="mt-4 rounded-xl bg-[#F4F4F5] p-4">
                <p className="text-xs font-bold text-[#121316]">Nasiya rejasini tanlang</p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {plans.map((p) => {
                    const est = calculateInstallmentMonthly(total, p.months, p.markupPercent, p.downPaymentPercent);
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => setInstallmentPlanId(p.id)}
                        className={`rounded-xl border p-3 text-left text-xs transition ${
                          installmentPlanId === p.id ? 'border-[#F5A623] bg-white ring-1 ring-[#F5A623]' : 'border-[#E4E4E7] bg-white'
                        }`}
                      >
                        <p className="font-bold text-[#121316]">{p.provider} · {p.months} oy</p>
                        <p className="mt-1 font-semibold text-[#F5A623] tabular">{formatUZS(est.monthly)} / oy</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              placeholder="Buyurtmaga izoh (ixtiyoriy)"
              className="mt-4 w-full rounded-xl border border-[#E4E4E7] p-3 text-sm focus:border-[#121316] focus:outline-none"
            />
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-[#ECECEE] bg-[#FAFAFA] p-6">
            <h2 className="text-base font-bold text-[#121316]">Buyurtma tarkibi</h2>
            <div className="mt-4 space-y-3 divide-y divide-[#ECECEE]">
              {items.map((i) => (
                <div key={i.variantId} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img src={i.image} alt={i.name} className="h-14 w-14 rounded-lg bg-white object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#121316]">{i.name}</p>
                    <p className="truncate text-xs text-[#6B7280]">{i.variantLabel} × {i.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-[#121316] tabular">
                    {formatUZS(i.unitPrice * i.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo */}
            <div className="mt-5 flex gap-2">
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="Promo-kod (TERMIZ300)"
                className="h-10 flex-1 rounded-xl border border-[#E4E4E7] bg-white px-3 text-xs font-mono uppercase focus:border-[#121316] focus:outline-none"
              />
              <Button type="button" variant="outline" size="md" onClick={applyPromo}>
                Qo‘llash
              </Button>
            </div>
            {promoMsg && <p className="mt-1.5 text-xs font-medium text-[#027A48]">{promoMsg}</p>}

            <div className="mt-5 space-y-2 border-t border-[#E4E4E7] pt-4 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <span>{t(locale, 'subtotal')}</span>
                <span className="tabular">{formatUZS(subtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-[#027A48]">
                  <span>{t(locale, 'discount')}</span>
                  <span className="tabular">-{formatUZS(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#52525B]">
                <span>{t(locale, 'deliveryFee')}</span>
                <span className="tabular">{deliveryFee === 0 ? t(locale, 'free') : formatUZS(deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E4E4E7] pt-3 text-lg font-extrabold text-[#121316]">
                <span>{t(locale, 'total')}</span>
                <span className="tabular">{formatUZS(total)}</span>
              </div>
              {paymentMethod === 'INSTALLMENT' && monthlyEstimate > 0 && (
                <p className="text-right text-xs font-semibold text-[#F5A623] tabular">
                  Taxminan {formatUZS(monthlyEstimate)} / oy
                </p>
              )}
            </div>

            <Button type="submit" variant="accent" size="lg" disabled={submitting} className="mt-6 w-full">
              {submitting ? 'Yuborilmoqda...' : 'Buyurtmani tasdiqlash'}
            </Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#71717A]">
              <ShieldCheck className="h-3.5 w-3.5" /> Ma‘lumotlar HTTPS va Zod bilan himoyalangan
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <StoreShell>
      <CheckoutContent />
    </StoreShell>
  );
}
