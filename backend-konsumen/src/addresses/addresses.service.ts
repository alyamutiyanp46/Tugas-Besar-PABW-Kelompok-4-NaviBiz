import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AddressResponse } from '../common/types.js';
import { newId } from '../common/utils/id.js';
import type { AddressDto } from './dto/address.dto.js';
import { Address } from './entities/address.entity.js';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address) private readonly addresses: Repository<Address>,
  ) {}

  private toResponse(address: Address): AddressResponse {
    return {
      id: address.id,
      label: address.label,
      recipient: address.recipient,
      phone: address.phone,
      street: address.street,
      city: address.city,
      province: address.province,
      postalCode: address.postalCode,
      isPrimary: address.isPrimary,
    };
  }

  private async findOwned(userId: string, id: string): Promise<Address> {
    const address = await this.addresses.findOne({ where: { id, userId } });
    if (!address) throw new NotFoundException('Alamat tidak ditemukan.');
    return address;
  }

  /** Jadikan semua alamat milik user non-primary (kecuali `exceptId`). */
  private async clearPrimary(userId: string, exceptId?: string): Promise<void> {
    const rows = await this.addresses.find({ where: { userId, isPrimary: true } });
    const toUpdate = rows.filter((row) => row.id !== exceptId);
    if (toUpdate.length === 0) return;
    for (const row of toUpdate) row.isPrimary = false;
    await this.addresses.save(toUpdate);
  }

  async list(userId: string): Promise<AddressResponse[]> {
    const rows = await this.addresses.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((row) => this.toResponse(row));
  }

  async create(userId: string, dto: AddressDto): Promise<AddressResponse> {
    const count = await this.addresses.count({ where: { userId } });
    const isPrimary = dto.isPrimary ?? count === 0;
    if (isPrimary) await this.clearPrimary(userId);

    const address: Address = {
      id: newId('addr'),
      userId,
      label: dto.label.trim(),
      recipient: dto.recipient.trim(),
      phone: dto.phone.trim(),
      street: dto.street.trim(),
      city: dto.city.trim(),
      province: dto.province.trim(),
      postalCode: dto.postalCode.trim(),
      isPrimary,
      createdAt: new Date(),
    };
    await this.addresses.save(address);
    return this.toResponse(address);
  }

  async update(userId: string, id: string, dto: AddressDto): Promise<AddressResponse> {
    const address = await this.findOwned(userId, id);
    if (dto.isPrimary) await this.clearPrimary(userId, id);

    address.label = dto.label.trim();
    address.recipient = dto.recipient.trim();
    address.phone = dto.phone.trim();
    address.street = dto.street.trim();
    address.city = dto.city.trim();
    address.province = dto.province.trim();
    address.postalCode = dto.postalCode.trim();
    if (dto.isPrimary !== undefined) address.isPrimary = dto.isPrimary;

    await this.addresses.save(address);
    return this.toResponse(address);
  }

  async remove(userId: string, id: string): Promise<void> {
    const address = await this.findOwned(userId, id);
    await this.addresses.delete({ id: address.id, userId });

    if (!address.isPrimary) return;
    const remaining = await this.addresses.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    if (remaining.length > 0 && !remaining.some((item) => item.isPrimary)) {
      remaining[0].isPrimary = true;
      await this.addresses.save(remaining[0]);
    }
  }

  async setPrimary(userId: string, id: string): Promise<void> {
    await this.findOwned(userId, id);
    const rows = await this.addresses.find({ where: { userId } });
    for (const row of rows) row.isPrimary = row.id === id;
    await this.addresses.save(rows);
  }
}
