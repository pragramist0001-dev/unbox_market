import { Body, Controller, Headers, HttpCode, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  computeClickSign,
  safeEqualStrings,
  verifyPaymeBasicAuth,
} from '../common/security';
import { StoreService } from '../store/store.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly store: StoreService) {}

  @Post('payme/webhook')
  @HttpCode(200)
  paymeWebhook(
    @Headers('authorization') authHeader: string | undefined,
    @Body() body: { method?: string; id?: number; params?: Record<string, unknown> },
  ) {
    const secret = process.env.PAYME_SECRET_KEY;
    if (secret && !verifyPaymeBasicAuth(authHeader, secret)) {
      return {
        id: body?.id ?? null,
        error: { code: -32504, message: { uz: 'Ruxsat berilmagan', ru: 'Недостаточно привилегий' } },
      };
    }

    const account = (body?.params?.account as Record<string, string> | undefined) ?? {};
    const orderNumber = account.order_id;
    if (body?.method === 'CheckPerformTransaction' && orderNumber) {
      try {
        const order = this.store.getOrderByNumber(orderNumber);
        const amountTiyin = Number(body.params?.amount || 0);
        if (amountTiyin !== order.total * 100) {
          return { id: body.id, error: { code: -31001, message: { uz: 'Summa noto‘g‘ri', ru: 'Неверная сумма' } } };
        }
        return { id: body.id, result: { allow: true } };
      } catch {
        return { id: body.id, error: { code: -31050, message: { uz: 'Buyurtma topilmadi', ru: 'Заказ не найден' } } };
      }
    }

    if (body?.method === 'PerformTransaction' && orderNumber) {
      const updated = this.store.updateOrderStatus(
        orderNumber,
        { status: 'CONFIRMED', paymentStatus: 'PAID', note: 'Payme webhook orqali to‘landi' },
        'Payme',
      );
      return { id: body.id, result: { transaction: updated.id, perform_time: Date.now(), state: 2 } };
    }

    return { id: body?.id ?? null, result: { ok: true } };
  }

  @Post('click/webhook')
  @HttpCode(200)
  clickWebhook(@Body() body: Record<string, string>) {
    const secret = process.env.CLICK_SECRET_KEY;
    if (secret) {
      const expected = computeClickSign({
        clickTransId: body.click_trans_id || '',
        serviceId: body.service_id || '',
        secretKey: secret,
        merchantTransId: body.merchant_trans_id || '',
        merchantPrepareId: body.merchant_prepare_id,
        amount: body.amount || '',
        action: body.action || '',
        signTime: body.sign_time || '',
      });
      if (!body.sign_string || !safeEqualStrings(expected.toLowerCase(), body.sign_string.toLowerCase())) {
        return { error: -1, error_note: 'SIGN CHECK FAILED!' };
      }
    }

    const orderNumber = body.merchant_trans_id;
    if (!orderNumber) return { error: -5, error_note: 'Order not found' };

    try {
      const order = this.store.getOrderByNumber(orderNumber);
      if (body.action === '1') {
        this.store.updateOrderStatus(
          order.id,
          { status: 'CONFIRMED', paymentStatus: 'PAID', note: 'Click webhook orqali to‘landi' },
          'Click',
        );
      }
      return {
        click_trans_id: body.click_trans_id,
        merchant_trans_id: orderNumber,
        merchant_prepare_id: order.id,
        merchant_confirm_id: order.id,
        error: 0,
        error_note: 'Success',
      };
    } catch {
      return { error: -5, error_note: 'Order not found' };
    }
  }
}
