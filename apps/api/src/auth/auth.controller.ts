import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  adminPasswordLoginSchema,
  requestOtpSchema,
  verifyOtpSchema,
} from '@unbox/types';
import { Request, Response } from 'express';
import { ZodValidationPipe } from '../common/security';
import { JwtAuthGuard, JwtPayload } from './auth.guard';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    const secure = process.env.NODE_ENV === 'production';
    res.cookie('unbox_access', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      maxAge: 24 * 60 * 60_000,
    });
    res.cookie('unbox_refresh', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      maxAge: 30 * 24 * 60 * 60_000,
    });
  }

  @Post('otp/request')
  requestOtp(@Body(new ZodValidationPipe(requestOtpSchema)) body: { phone: string }) {
    return this.auth.requestOtp(body.phone);
  }

  @Post('otp/verify')
  verifyOtp(
    @Body(new ZodValidationPipe(verifyOtpSchema)) body: { phone: string; code: string; fullName?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = this.auth.verifyOtp(body.phone, body.code, body.fullName);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user, accessToken: result.accessToken };
  }

  @Post('admin/login')
  adminLogin(
    @Body(new ZodValidationPipe(adminPasswordLoginSchema)) body: { phone: string; passcode: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = this.auth.loginWithPasscode(body.phone, body.passcode);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user, accessToken: result.accessToken };
  }

  @Post('refresh')
  refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.unbox_refresh;
    const result = this.auth.refresh(token);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user, accessToken: result.accessToken };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('unbox_access');
    res.clearCookie('unbox_refresh');
    return { ok: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: Request & { user: JwtPayload }) {
    return { user: req.user };
  }
}
