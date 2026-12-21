'use client';

import { Button } from '@unbox/ui';
import { CheckCircle2, MessageSquare, PhoneCall, Send, X } from 'lucide-react';
import * as React from 'react';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

export function ContactModal() {
  const open = useAppStore((s) => s.contactModalOpen);
  const topicPreset = useAppStore((s) => s.contactTopic);
  const setOpen = useAppStore((s) => s.setContactModalOpen);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('+998');
  const [topic, setTopic] = React.useState('Mahsulot tanlash bo‘yicha maslahat');
  const [message, setMessage] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  React.useEffect(() => {
    if (topicPreset) setTopic(topicPreset);
  }, [topicPreset]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/inquiries', {
        method: 'POST',
        body: JSON.stringify({ name, phone, topic, message }),
      });
      setSent(true);
      showToast('So‘rovingiz qabul qilindi! Tez orada bog‘lanamiz.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik yuz berdi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => {
    setOpen(false);
    window.setTimeout(() => {
      setSent(false);
      setName('');
      setPhone('+998');
      setMessage('');
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 no-print">
      <div className="fixed inset-0 bg-[#0B0B0D]/65 backdrop-blur-sm" onClick={close} />
      <div className="animate-hero-up relative z-10 w-full max-w-lg overflow-hidden rounded-[28px] border border-[#F5A623]/25 bg-white shadow-2xl">
        {/* Luxury Black + Gold Header */}
        <div className="relative bg-[#0E0F12] px-6 py-5 text-white">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-2xl"
            style={{ background: 'rgba(245,166,35,0.28)' }}
          />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5A623]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5A623]">
                <PhoneCall className="h-3 w-3" /> Qayta aloqa
              </span>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight">
                Biz bilan bog‘laning
              </h2>
              <p className="mt-0.5 text-xs text-white/70">
                Raqamingizni qoldiring — mutaxassisimiz 10 daqiqada qo‘ng‘iroq qiladi.
              </p>
            </div>
            <button
              onClick={close}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {sent ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7E6] text-[#DD8E0E]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#111214]">
                Rahmat! So‘rovingiz yuborildi
              </h3>
              <p className="mt-1.5 text-sm text-[#52525B]">
                Unbox menejeri <span className="font-mono font-bold text-[#111214]">{phone}</span> raqamiga tez orada aloqaga chiqadi.
              </p>
              <Button variant="primary" className="mt-6" onClick={close}>
                Yopish
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#52525B]">Ismingiz *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Azizbek"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E4E4E9] bg-[#FAFAFB] px-3.5 text-sm focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F5A623]/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#52525B]">Telefon raqam *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998901234567"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E4E4E9] bg-[#FAFAFB] px-3.5 font-mono text-sm focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F5A623]/20"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#52525B]">Mavzu</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E4E4E9] bg-[#FAFAFB] px-3.5 text-sm focus:border-[#F5A623] focus:bg-white focus:outline-none"
                >
                  <option>Mahsulot tanlash bo‘yicha maslahat</option>
                  <option>Nasiya / Muddatli to‘lov haqida</option>
                  <option>Trade-In (eski telefonni almashtirish)</option>
                  <option>Yetkazib berish va kafolat</option>
                  <option>Boshqa savol</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#52525B]">Xabar (ixtiyoriy)</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Masalan: iPhone 16 Pro Max 256GB ranglari bormi?"
                  className="mt-1.5 w-full resize-none rounded-xl border border-[#E4E4E9] bg-[#FAFAFB] p-3.5 text-sm focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F5A623]/20"
                />
              </div>

              <Button type="submit" variant="accent" size="lg" disabled={submitting} className="w-full">
                <Send className="h-4 w-4" />
                {submitting ? 'Yuborilmoqda...' : 'Qo‘ng‘iroq buyurtma qilish'}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#71717A]">
                <MessageSquare className="h-3.5 w-3.5 text-[#DD8E0E]" /> Ma‘lumotlaringiz faqat aloqa uchun ishlatiladi
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
