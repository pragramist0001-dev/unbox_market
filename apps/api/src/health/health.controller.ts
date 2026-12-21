import { Controller, Get, Header } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { StoreService } from '../store/store.service';

@ApiTags('Health')
@Controller()
export class HealthController {
  constructor(private readonly store: StoreService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'unbox-api',
      driver: process.env.DB_DRIVER || 'file',
      uptimeSec: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4')
  metrics() {
    const stats = this.store.getDashboardStats();
    const mem = process.memoryUsage();
    return [
      '# HELP unbox_orders_total Total marketplace orders',
      '# TYPE unbox_orders_total gauge',
      `unbox_orders_total ${stats.totalOrders}`,
      '# HELP unbox_revenue_uzs Total marketplace revenue in UZS',
      '# TYPE unbox_revenue_uzs gauge',
      `unbox_revenue_uzs ${stats.totalRevenue}`,
      '# HELP unbox_products_total Total active products',
      '# TYPE unbox_products_total gauge',
      `unbox_products_total ${stats.totalProducts}`,
      '# HELP unbox_process_resident_memory_bytes Process RSS memory',
      '# TYPE unbox_process_resident_memory_bytes gauge',
      `unbox_process_resident_memory_bytes ${mem.rss}`,
    ].join('\n');
  }
}
