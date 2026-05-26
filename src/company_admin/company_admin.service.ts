import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCompanyAdminDto } from './dto/create-company_admin.dto';
import { UpdateCompanyAdminDto } from './dto/update-company_admin.dto';
import { CompanyAdmin } from './entities/company_admin.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CompanyAdminService {
  constructor(
    @InjectRepository(CompanyAdmin)
    private readonly repo: Repository<CompanyAdmin>,
  ) {}

  async create(createCompanyAdminDto: CreateCompanyAdminDto) {
    const payload: any = { ...createCompanyAdminDto };

    // If a plaintext password is provided, hash it and set passwordHash
    if (payload.password) {
      payload.passwordHash = await bcrypt.hash(payload.password, 10);
      delete payload.password;
      delete payload.passwordConfirm;
    }

    // Ensure refresh token hash is null by default
    if (payload.refreshTokenHash === undefined) payload.refreshTokenHash = null;

    const entity = this.repo.create(payload);
    return this.repo.save(entity);
  }

  async findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    const item = await this.repo.findOneBy({ caid: numericId as any });
    if (!item) throw new NotFoundException('CompanyAdmin not found');
    return item;
  }

  async update(id: string, updateCompanyAdminDto: UpdateCompanyAdminDto) {
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    const entity = await this.repo.preload({ caid: numericId as any, ...(updateCompanyAdminDto as any) });
    if (!entity) throw new NotFoundException('CompanyAdmin not found');
    return this.repo.save(entity);
  }

  async setActiveStatus(id: string, isActive: boolean) {
    const item = await this.findOne(id);
    item.isActive = isActive;
    return this.repo.save(item);
  }

  async toggleActiveStatus(id: string) {
    const item = await this.findOne(id);
    item.isActive = !item.isActive;
    return this.repo.save(item);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
    return { deleted: true };
  }
}
