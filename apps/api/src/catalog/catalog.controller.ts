import { Controller, Get, Param, Post, Body, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProductCondition } from '@unbox/types';
import { StoreService } from '../store/store.service';

@ApiTags('Catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly store: StoreService) {}

  @Get('bootstrap')
  bootstrap() {
    return {
      settings: this.store.getSettings(),
      banners: this.store.listBanners(false),
      categories: this.store.listCategories(false),
      brands: this.store.listBrands(false),
      installmentPlans: this.store.listInstallmentPlans(false),
    };
  }

  @Get('settings')
  settings() {
    return this.store.getSettings();
  }

  @Get('banners')
  banners() {
    return this.store.listBanners(false);
  }

  @Get('categories')
  categories() {
    return this.store.listCategories(false);
  }

  @Get('brands')
  brands() {
    return this.store.listBrands(false);
  }

  @Get('installment-plans')
  installmentPlans() {
    return this.store.listInstallmentPlans(false);
  }

  @Get('deals')
  deals() {
    return this.store
      .listProducts({})
      .filter(
        (p) =>
          p.isHotDeal ||
          p.variants.some((v) => v.compareAtPrice && v.compareAtPrice > v.price),
      );
  }

  @Get('products')
  products(
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('brand') brand?: string,
    @Query('condition') condition?: ProductCondition,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('storage') storage?: string,
    @Query('ram') ram?: string,
    @Query('color') color?: string,
    @Query('featured') featured?: string,
    @Query('hotDeal') hotDeal?: string,
    @Query('newArrival') newArrival?: string,
    @Query('sort') sort?: 'featured' | 'price_asc' | 'price_desc' | 'newest' | 'rating',
  ) {
    return this.store.listProducts({
      q,
      category,
      brand,
      condition,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      storage,
      ram,
      color,
      featured: featured === 'true',
      hotDeal: hotDeal === 'true',
      newArrival: newArrival === 'true',
      sort,
    });
  }

  @Get('products/:slug')
  product(@Param('slug') slug: string) {
    return this.store.getProductBySlugOrId(slug);
  }

  @Post('promo/validate')
  validatePromo(@Body() body: { code?: string; subtotal?: number }) {
    if (!body?.code || typeof body.subtotal !== 'number') {
      return { valid: false, discount: 0, message: 'Promo-kodni kiriting' };
    }
    return this.store.validatePromoCode(body.code, body.subtotal);
  }
}
