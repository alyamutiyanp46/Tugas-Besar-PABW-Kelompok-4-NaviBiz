import { Controller, Get } from '@nestjs/common';
import {
  CheckoutService,
  type DeliveryMethodResponse,
  type PaymentMethodResponse,
} from './checkout.service.js';

@Controller()
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Get('payment-methods')
  listPaymentMethods(): Promise<PaymentMethodResponse[]> {
    return this.checkoutService.listPaymentMethods();
  }

  @Get('delivery-methods')
  listDeliveryMethods(): Promise<DeliveryMethodResponse[]> {
    return this.checkoutService.listDeliveryMethods();
  }
}
