import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Banner,
  Brand,
  Category,
  InquiryStatus,
  InstallmentPlan,
  OrderStatus,
  PromoCode,
  SerialStatus,
  SiteSettings,
  UserRole,
  createProductSchema,
  createSerialSchema,
  updateOrderStatusSchema,
} from '@unbox/types';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { Request } from 'express';
import { z } from 'zod';
import { JwtAuthGuard, JwtPayload, Roles, RolesGuard } from '../auth/auth.guard';
import { hasValidImageMagicBytes, ZodValidationPipe } from '../common/security';
import { EventsGateway } from '../events/events.gateway';
import { StoreService } from '../store/store.service';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'MANAGER', 'WAREHOUSE', 'COURIER')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly store: StoreService,
    private readonly events: EventsGateway,
  ) {}

  @Get('dashboard')
  dashboard() {
    return this.store.getDashboardStats();
  }

  // ---------- Products ----------

  @Get('products')
  listProducts(@Query('q') q?: string) {
    return this.store.listProducts({ q, includeInactive: true });
  }

  @Roles('ADMIN', 'MANAGER')
  @Post('products')
  createProduct(
    @Body(new ZodValidationPipe(createProductSchema)) body: z.infer<typeof createProductSchema>,
    @Req() req: Request & { user: JwtPayload },
  ) {
    const created = this.store.saveProduct(body, req.user.fullName);
    this.events.emit('catalog.updated', { type: 'product', id: created.id });
    return created;
  }

  @Roles('ADMIN', 'MANAGER')
  @Put('products/:id')
  updateProduct(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createProductSchema)) body: z.infer<typeof createProductSchema>,
    @Req() req: Request & { user: JwtPayload },
  ) {
    const updated = this.store.saveProduct({ ...body, id }, req.user.fullName);
    this.events.emit('catalog.updated', { type: 'product', id: updated.id });
    return updated;
  }

  @Roles('ADMIN')
  @Delete('products/:id')
  deleteProduct(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    const result = this.store.deleteProduct(id, req.user.fullName);
    this.events.emit('catalog.updated', { type: 'product', id });
    return result;
  }

  // ---------- Image Upload (stores safely on disk; swap with S3/MinIO + Sharp in prod) ----------

  @Roles('ADMIN', 'MANAGER')
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadImage(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Rasm faylini tanlang');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (!allowed.includes(file.mimetype) || !hasValidImageMagicBytes(file.buffer, file.mimetype)) {
      throw new BadRequestException('Fayl haqiqiy JPG, PNG, WebP yoki AVIF rasm bo‘lishi kerak');
    }
    const ext = file.mimetype === 'image/png' ? 'png' : file.mimetype === 'image/webp' ? 'webp' : file.mimetype === 'image/avif' ? 'avif' : 'jpg';
    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    const filename = `${randomUUID()}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, filename), file.buffer);
    const baseUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.API_PORT || 4000}`;
    return { url: `${baseUrl}/uploads/${filename}`, filename };
  }

  // ---------- Categories & Brands ----------

  @Get('categories')
  categories() {
    return this.store.listCategories(true);
  }

  @Roles('ADMIN', 'MANAGER')
  @Post('categories')
  saveCategory(@Body() body: Omit<Category, 'id'> & { id?: string }, @Req() req: Request & { user: JwtPayload }) {
    const saved = this.store.saveCategory(body, req.user.fullName);
    this.events.emit('catalog.updated', { type: 'category', id: saved.id });
    return saved;
  }

  @Roles('ADMIN')
  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    return this.store.deleteCategory(id, req.user.fullName);
  }

  @Get('brands')
  brands() {
    return this.store.listBrands(true);
  }

  @Roles('ADMIN', 'MANAGER')
  @Post('brands')
  saveBrand(@Body() body: Omit<Brand, 'id'> & { id?: string }, @Req() req: Request & { user: JwtPayload }) {
    const saved = this.store.saveBrand(body, req.user.fullName);
    this.events.emit('catalog.updated', { type: 'brand', id: saved.id });
    return saved;
  }

  @Roles('ADMIN')
  @Delete('brands/:id')
  deleteBrand(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    return this.store.deleteBrand(id, req.user.fullName);
  }

  // ---------- Banners ----------

  @Get('banners')
  banners() {
    return this.store.listBanners(true);
  }

  @Roles('ADMIN', 'MANAGER')
  @Post('banners')
  saveBanner(@Body() body: Omit<Banner, 'id'> & { id?: string }, @Req() req: Request & { user: JwtPayload }) {
    const saved = this.store.saveBanner(body, req.user.fullName);
    this.events.emit('settings.updated', { type: 'banner' });
    return saved;
  }

  @Roles('ADMIN')
  @Delete('banners/:id')
  deleteBanner(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    const res = this.store.deleteBanner(id, req.user.fullName);
    this.events.emit('settings.updated', { type: 'banner' });
    return res;
  }

  // ---------- Orders ----------

  @Get('orders')
  orders(@Query('status') status?: OrderStatus) {
    return this.store.listOrders(status);
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateOrderStatusSchema)) body: z.infer<typeof updateOrderStatusSchema>,
    @Req() req: Request & { user: JwtPayload },
  ) {
    const updated = this.store.updateOrderStatus(id, body, req.user.fullName);
    this.events.emit('order.updated', { id: updated.id, orderNumber: updated.orderNumber, status: updated.status });
    return updated;
  }

  @Roles('ADMIN', 'MANAGER', 'WAREHOUSE')
  @Post('orders/:id/items/:itemId/serial')
  assignSerial(
    @Param('id') orderId: string,
    @Param('itemId') itemId: string,
    @Body() body: { imeiOrSerial: string },
    @Req() req: Request & { user: JwtPayload },
  ) {
    if (!body?.imeiOrSerial?.trim()) throw new BadRequestException('IMEI yoki seriya raqamini kiriting');
    return this.store.assignSerialToOrderItem(orderId, itemId, body.imeiOrSerial, req.user.fullName);
  }

  // ---------- Serials / IMEI ----------

  @Get('serials')
  serials(@Query('variantId') variantId?: string, @Query('status') status?: SerialStatus) {
    return this.store.listSerials({ variantId, status });
  }

  @Roles('ADMIN', 'MANAGER', 'WAREHOUSE')
  @Post('serials')
  addSerial(
    @Body(new ZodValidationPipe(createSerialSchema)) body: z.infer<typeof createSerialSchema>,
    @Req() req: Request & { user: JwtPayload },
  ) {
    return this.store.addSerial(body, req.user.fullName);
  }

  @Roles('ADMIN', 'MANAGER', 'WAREHOUSE')
  @Patch('serials/:id')
  updateSerial(
    @Param('id') id: string,
    @Body() body: { status: SerialStatus },
    @Req() req: Request & { user: JwtPayload },
  ) {
    return this.store.updateSerialStatus(id, body.status, req.user.fullName);
  }

  @Roles('ADMIN')
  @Delete('serials/:id')
  deleteSerial(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    return this.store.deleteSerial(id, req.user.fullName);
  }

  // ---------- Installment & Promo Codes ----------

  @Get('installment-plans')
  installmentPlans() {
    return this.store.listInstallmentPlans(true);
  }

  @Roles('ADMIN', 'MANAGER')
  @Post('installment-plans')
  saveInstallment(
    @Body() body: Omit<InstallmentPlan, 'id'> & { id?: string },
    @Req() req: Request & { user: JwtPayload },
  ) {
    const saved = this.store.saveInstallmentPlan(body, req.user.fullName);
    this.events.emit('settings.updated', { type: 'installment' });
    return saved;
  }

  @Roles('ADMIN')
  @Delete('installment-plans/:id')
  deleteInstallment(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    return this.store.deleteInstallmentPlan(id, req.user.fullName);
  }

  @Get('promo-codes')
  promoCodes() {
    return this.store.listPromoCodes();
  }

  @Roles('ADMIN', 'MANAGER')
  @Post('promo-codes')
  savePromo(
    @Body() body: Omit<PromoCode, 'id' | 'usedCount'> & { id?: string },
    @Req() req: Request & { user: JwtPayload },
  ) {
    return this.store.savePromoCode(body, req.user.fullName);
  }

  @Roles('ADMIN')
  @Delete('promo-codes/:id')
  deletePromo(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    return this.store.deletePromoCode(id, req.user.fullName);
  }

  // ---------- Site Settings, Users & Audit Logs ----------

  @Get('settings')
  settings() {
    return this.store.getSettings();
  }

  @Roles('ADMIN')
  @Put('settings')
  updateSettings(@Body() body: Partial<SiteSettings>, @Req() req: Request & { user: JwtPayload }) {
    const updated = this.store.updateSettings(body, req.user.fullName);
    this.events.emit('settings.updated', { type: 'global' });
    return updated;
  }

  @Roles('ADMIN')
  @Get('users')
  users() {
    return this.store.listUsers();
  }

  @Roles('ADMIN')
  @Patch('users/:id/role')
  updateUserRole(
    @Param('id') id: string,
    @Body() body: { role: UserRole },
    @Req() req: Request & { user: JwtPayload },
  ) {
    return this.store.updateUserRole(id, body.role, req.user.fullName);
  }

  @Roles('ADMIN')
  @Get('audit-logs')
  auditLogs() {
    return this.store.listAuditLogs();
  }

  // ---------- Customer Inquiries ----------

  @Get('inquiries')
  inquiries(@Query('status') status?: InquiryStatus) {
    return this.store.listInquiries(status);
  }

  @Roles('ADMIN', 'MANAGER')
  @Patch('inquiries/:id')
  updateInquiry(
    @Param('id') id: string,
    @Body() body: { status: InquiryStatus },
    @Req() req: Request & { user: JwtPayload },
  ) {
    return this.store.updateInquiryStatus(id, body.status, req.user.fullName);
  }

  @Roles('ADMIN')
  @Delete('inquiries/:id')
  deleteInquiry(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) {
    return this.store.deleteInquiry(id, req.user.fullName);
  }
}
