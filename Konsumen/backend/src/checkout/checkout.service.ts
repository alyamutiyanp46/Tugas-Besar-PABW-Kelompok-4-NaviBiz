import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { DeliveryMethodId, PaymentMethodId } from '../common/types.js';
import { DeliveryMethod } from './entities/delivery-method.entity.js';
import { PaymentMethod } from './entities/payment-method.entity.js';

export interface PaymentMethodResponse {
  id: PaymentMethodId;
  label: string;
  description: string;
  icon: string;
}

export interface DeliveryMethodResponse {
  id: DeliveryMethodId;
  label: string;
  description: string;
  icon: string;
  fee: number;
}

@Injectable()
export class CheckoutService {
  constructor(
    @InjectRepository(PaymentMethod)
    private readonly paymentMethods: Repository<PaymentMethod>,
    @InjectRepository(DeliveryMethod)
    private readonly deliveryMethods: Repository<DeliveryMethod>,
  ) {}

  async listPaymentMethods(): Promise<PaymentMethodResponse[]> {
    const rows = await this.paymentMethods.find({ order: { sortOrder: 'ASC' } });
    return rows.map((row) => ({
      id: row.id,
      label: row.label,
      description: row.description,
      icon: row.icon,
    }));
  }

  async listDeliveryMethods(): Promise<DeliveryMethodResponse[]> {
    const rows = await this.deliveryMethods.find({ order: { sortOrder: 'ASC' } });
    return rows.map((row) => ({
      id: row.id,
      label: row.label,
      description: row.description,
      icon: row.icon,
      fee: row.fee,
    }));
  }
}
