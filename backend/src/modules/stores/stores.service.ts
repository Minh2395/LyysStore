import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store, StoreLocationType } from '../../database/entities';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
  ) {}

  // CREATE STORE
  async create(createStoreDto: CreateStoreDto, ownerId: string) {
    const store = this.storeRepository.create({
      ...createStoreDto,
      owner_id: ownerId,
      location_type: createStoreDto.location_type ?? StoreLocationType.STORE,
      parent_store_id: createStoreDto.parent_store_id ?? null,
      operating_hours: createStoreDto.operating_hours ?? null,
      is_active: createStoreDto.is_active ?? true,
    });
    return this.storeRepository.save(store);
  }

  // GET ALL STORES (active only)
  async findAll() {
    return this.storeRepository.find({
      where: { is_active: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findAllForAdmin() {
    return this.storeRepository.find({
      order: { location_type: 'ASC', name: 'ASC' },
    });
  }

  async findOne(id: string) {
    const store = await this.storeRepository.findOneBy({ _id: id });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async update(id: string, updateStoreDto: UpdateStoreDto) {
    await this.findOne(id);
    await this.storeRepository.update({ _id: id }, updateStoreDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.storeRepository.update({ _id: id }, { is_active: false });
    return this.findOne(id);
  }
}
