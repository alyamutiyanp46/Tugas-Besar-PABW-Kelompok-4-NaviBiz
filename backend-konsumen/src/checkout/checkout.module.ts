import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckoutController } from './checkout.controller.js';
import { CheckoutService } from './checkout.service.js';
import { DeliveryMethod } from './entities/delivery-method.entity.js';
import { PaymentMethod } from './entities/payment-method.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentMethod, DeliveryMethod])],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class CheckoutModule {}
