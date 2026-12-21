import { Injectable, Logger } from '@nestjs/common';
import { Order, formatUZS } from '@unbox/types';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async sendSmsOtp(phone: string, code: string): Promise<void> {
    const provider = process.env.SMS_PROVIDER || 'console';
    const message = `Unbox.uz kirish kodi: ${code}. Hech kimga bermang!`;

    if (provider === 'eskiz' && process.env.ESKIZ_EMAIL && process.env.ESKIZ_PASSWORD) {
      try {
        const authRes = await fetch('https://notify.eskiz.uz/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: process.env.ESKIZ_EMAIL,
            password: process.env.ESKIZ_PASSWORD,
          }),
        });
        const authData = (await authRes.json()) as { data?: { token?: string } };
        if (authData?.data?.token) {
          await fetch('https://notify.eskiz.uz/api/message/sms/send', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${authData.data.token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              mobile_phone: phone.replace('+', ''),
              message,
              from: '4546',
            }),
          });
          return;
        }
      } catch (err) {
        this.logger.error(`Eskiz SMS error: ${String(err)}`);
      }
    }

    this.logger.log(`[SMS OTP -> ${phone}] ${message}`);
  }

  async notifyNewOrder(order: Order): Promise<void> {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_ORDERS_CHAT_ID;
    const lines = [
      `Yangi buyurtma: ${order.orderNumber}`,
      `Mijoz: ${order.customerName} (${order.customerPhone})`,
      `Yetkazish: ${order.deliveryType}${order.address ? ` — ${order.address}` : ''}`,
      `To‘lov: ${order.paymentMethod}${order.installmentProvider ? ` (${order.installmentProvider} ${order.installmentMonths} oy)` : ''}`,
      `Summa: ${formatUZS(order.total)}`,
      ...order.items.map((i) => `• ${i.productName} (${i.variantLabel}) x${i.quantity}`),
    ];
    const text = lines.join('\n');

    if (token && chatId) {
      try {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text }),
        });
        return;
      } catch (err) {
        this.logger.error(`Telegram alert error: ${String(err)}`);
      }
    }

    this.logger.log(`[TELEGRAM ALERT]\n${text}`);
  }

  async notifyNewInquiry(inq: { name: string; phone: string; topic?: string; message?: string }): Promise<void> {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_ORDERS_CHAT_ID;
    const text = [
      `Yangi murojaat (Qayta qo‘ng‘iroq)`,
      `Mijoz: ${inq.name} (${inq.phone})`,
      `Mavzu: ${inq.topic || 'Umumiy savol'}`,
      inq.message ? `Xabar: ${inq.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    if (token && chatId) {
      try {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text }),
        });
        return;
      } catch (err) {
        this.logger.error(`Telegram inquiry alert error: ${String(err)}`);
      }
    }

    this.logger.log(`[TELEGRAM INQUIRY]\n${text}`);
  }
}
