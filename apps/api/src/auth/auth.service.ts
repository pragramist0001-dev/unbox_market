import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomInt } from 'crypto';
import { User } from '@unbox/types';
import {
  hashSecret,
  InMemoryRateLimiter,
  verifySecret,
} from '../common/security';
import { NotificationsService } from '../integrations/notifications.service';
import { StoreService } from '../store/store.service';
import { JwtPayload } from './auth.guard';

interface PendingOtp {
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

@Injectable()
export class AuthService {
  private readonly otps = new Map<string, PendingOtp>();
  private readonly rateLimiter = new InMemoryRateLimiter();

  constructor(
    private readonly store: StoreService,
    private readonly jwtService: JwtService,
    private readonly notifications: NotificationsService,
  ) {}

  async requestOtp(phone: string): Promise<{ sent: boolean; devCode?: string; expiresInSec: number }> {
    const rate = this.rateLimiter.consume(`otp:${phone}`, 5, 10 * 60_000);
    if (!rate.allowed) {
      throw new HttpException(
        `Juda ko‘p so‘rov. ${rate.retryAfterSec} soniyadan keyin qayta urinib ko‘ring.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const code = String(randomInt(100000, 999999));
    this.otps.set(phone, {
      codeHash: hashSecret(code),
      expiresAt: Date.now() + 5 * 60_000,
      attempts: 0,
    });

    await this.notifications.sendSmsOtp(phone, code);

    const isProd = process.env.NODE_ENV === 'production' && (process.env.SMS_PROVIDER || 'console') !== 'console';
    return {
      sent: true,
      expiresInSec: 300,
      ...(isProd ? {} : { devCode: code }),
    };
  }

  verifyOtp(phone: string, code: string, fullName?: string) {
    const record = this.otps.get(phone);
    if (!record || record.expiresAt < Date.now()) {
      throw new BadRequestException('Kod eskirgan yoki topilmadi. Yangi kod so‘rang.');
    }
    if (record.attempts >= 5) {
      this.otps.delete(phone);
      throw new BadRequestException('Urinishlar soni tugadi. Yangi kod so‘rang.');
    }
    record.attempts += 1;
    if (!verifySecret(code, record.codeHash)) {
      throw new UnauthorizedException('SMS kod noto‘g‘ri');
    }
    this.otps.delete(phone);

    const user = this.store.upsertCustomer(phone, fullName);
    const { passwordHash: _, ...publicUser } = user;
    return this.issueTokens(publicUser);
  }

  loginWithPasscode(phone: string, passcode: string) {
    const rate = this.rateLimiter.consume(`login:${phone}`, 8, 10 * 60_000);
    if (!rate.allowed) {
      throw new HttpException(
        `Juda ko‘p urinish. ${rate.retryAfterSec} soniyadan keyin qayta urinib ko‘ring.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = this.store.findUserByPhone(phone);
    if (!user || !user.passwordHash || !verifySecret(passcode, user.passwordHash)) {
      throw new UnauthorizedException('Telefon raqam yoki parol noto‘g‘ri');
    }

    const { passwordHash: _, ...publicUser } = user;
    return this.issueTokens(publicUser);
  }

  refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'dev_unbox_refresh_secret_key_change_prod',
      });
      const user = this.store.findUserById(payload.sub);
      if (!user) throw new UnauthorizedException();
      const { passwordHash: _, ...publicUser } = user;
      return this.issueTokens(publicUser);
    } catch {
      throw new UnauthorizedException('Refresh token yaroqsiz');
    }
  }

  private issueTokens(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
      fullName: user.fullName,
    };
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'dev_unbox_access_secret_key_change_prod',
      expiresIn: '1d',
    });
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'dev_unbox_refresh_secret_key_change_prod',
      expiresIn: '30d',
    });
    return { user, accessToken, refreshToken };
  }
}
