import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AdminController } from './admin/admin.controller';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { CatalogController } from './catalog/catalog.controller';
import { EventsGateway } from './events/events.gateway';
import { HealthController } from './health/health.controller';
import { NotificationsService } from './integrations/notifications.service';
import { InquiriesController, OrdersController } from './orders/orders.controller';
import { PaymentsController } from './payments/payments.controller';
import { StoreService } from './store/store.service';

@Module({
  imports: [
    JwtModule.register({
      global: true,
    }),
  ],
  controllers: [
    HealthController,
    AuthController,
    CatalogController,
    OrdersController,
    InquiriesController,
    PaymentsController,
    AdminController,
  ],
  providers: [StoreService, AuthService, EventsGateway, NotificationsService],
})
export class AppModule {}
