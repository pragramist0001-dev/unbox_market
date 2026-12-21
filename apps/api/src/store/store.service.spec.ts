import { calculateInstallmentMonthly } from '@unbox/types';
import {
  computeClickSign,
  hasValidImageMagicBytes,
  levenshteinDistance,
  maskPhone,
  verifyPaymeBasicAuth,
} from '../common/security';
import { StoreService } from './store.service';

describe('Unbox API core business logic', () => {
  it('calculates installment monthly payment correctly', () => {
    const res = calculateInstallmentMonthly(12000000, 12, 24, 0);
    expect(res.downPayment).toBe(0);
    expect(res.monthly).toBe(1240000);
    expect(res.total).toBe(14880000);
  });

  it('supports typo-tolerant product search', () => {
    const store = new StoreService();
    store.onModuleInit();
    const results = store.listProducts({ q: 'iphne 16 pro' });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].slug).toBe('iphone-16-pro-max');
    expect(levenshteinDistance('iphne', 'iphone')).toBe(1);
  });

  it('validates promo code and computes discount', () => {
    const store = new StoreService();
    store.onModuleInit();
    const valid = store.validatePromoCode('TERMIZ300', 10000000);
    expect(valid.valid).toBe(true);
    expect(valid.discount).toBe(300000);
    const tooLow = store.validatePromoCode('TERMIZ300', 1000000);
    expect(tooLow.valid).toBe(false);
  });

  it('verifies Payme Basic Auth and Click MD5 signature', () => {
    const header = `Basic ${Buffer.from('Paycom:secret123').toString('base64')}`;
    expect(verifyPaymeBasicAuth(header, 'secret123')).toBe(true);
    expect(verifyPaymeBasicAuth(header, 'wrong')).toBe(false);
    const sign = computeClickSign({
      clickTransId: '1',
      serviceId: '2',
      secretKey: 'sec',
      merchantTransId: 'UNB-2026-1001',
      amount: '100000',
      action: '0',
      signTime: '2026-01-01 00:00:00',
    });
    expect(sign).toHaveLength(32);
  });

  it('validates image magic bytes and masks PII phone numbers', () => {
    const fakeJpg = Buffer.from('<script>alert(1)</script>');
    expect(hasValidImageMagicBytes(fakeJpg, 'image/jpeg')).toBe(false);
    const realPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(hasValidImageMagicBytes(realPng, 'image/png')).toBe(true);
    expect(maskPhone('+998907771122')).toBe('+998 ** *** **22');
  });
});
