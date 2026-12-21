import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { createInquirySchema, createOrderSchema } from '@unbox/types';
import { Request } from 'express';
import { z } from 'zod';
import {
  InMemoryRateLimiter,
  maskAddress,
  maskPhone,
  ZodValidationPipe,
} from '../common/security';
import { EventsGateway } from '../events/events.gateway';
import { NotificationsService } from '../integrations/notifications.service';
import { StoreService } from '../store/store.service';

const orderLimiter = new InMemoryRateLimiter();
const inquiryLimiter = new InMemoryRateLimiter();

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly store: StoreService,
    private readonly events: EventsGateway,
    private readonly notifications: NotificationsService,
  ) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(createOrderSchema)) body: z.infer<typeof createOrderSchema>,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const check = orderLimiter.consume(`order:${ip}`, 10, 5 * 60_000);
    if (!check.allowed) {
      throw new HttpException(
        `Juda ko‘p buyurtma so‘rovi. ${check.retryAfterSec} soniyadan keyin qayta urinib ko‘ring.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const order = this.store.createOrder(body);
    this.events.emit('order.created', {
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
    });
    await this.notifications.notifyNewOrder(order);
    return order;
  }

  @Get('track/:orderNumber')
  track(@Param('orderNumber') orderNumber: string, @Query('phone') phone?: string) {
    const order = this.store.getOrderByNumber(orderNumber, phone);
    // Protect PII (IDOR hardening): only return full phone/address when phone verification is supplied
    if (!phone) {
      return {
        ...order,
        customerPhone: maskPhone(order.customerPhone),
        address: maskAddress(order.address),
        landmark: undefined,
        courierPhone: order.courierPhone ? maskPhone(order.courierPhone) : undefined,
      };
    }
    return order;
  }
}

@ApiTags('Inquiries')
@Controller('inquiries')
export class InquiriesController {
  constructor(
    private readonly store: StoreService,
    private readonly events: EventsGateway,
    private readonly notifications: NotificationsService,
  ) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(createInquirySchema)) body: z.infer<typeof createInquirySchema>,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const check = inquiryLimiter.consume(`inq:${ip}`, 6, 5 * 60_000);
    if (!check.allowed) {
      throw new HttpException(
        `Juda ko‘p murojaat yuborildi. ${check.retryAfterSec} soniyadan keyin urinib ko‘ring.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const created = this.store.createInquiry(body);
    this.events.emit('inquiry.created', created);
    await this.notifications.notifyNewInquiry(created);
    return created;
  }
}
