import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCompanyAdminDto } from './dto/create-company_admin.dto';
import { UpdateCompanyAdminDto } from './dto/update-company_admin.dto';
import { CompanyAdmin } from './entities/company_admin.entity';
import { Company } from '../company/entities/company.entity';
import { VcsAdmin } from '../vcs_admin/entities/vcs-admin.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CompanyAdminService {
  constructor(
    @InjectRepository(CompanyAdmin)
    private readonly repo: Repository<CompanyAdmin>,
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
    @InjectRepository(VcsAdmin)
    private readonly vcsAdminRepository: Repository<VcsAdmin>,
  ) {}

  private async resolveVcsAdmin(uid: string): Promise<VcsAdmin> {
    const admin = await this.vcsAdminRepository.findOne({
      where: { id: uid as any },
    });
    if (!admin) {
      throw new BadRequestException(`VCS admin with id ${uid} does not exist.`);
    }
    return admin;
  }

  async create(
    createCompanyAdminDto: CreateCompanyAdminDto,
    creatorUid?: string,
  ) {
    const payload: Record<string, unknown> = { ...createCompanyAdminDto };

    if (payload.email) {
      const existing = await this.repo.findOneBy({
        email: payload.email as string,
      });
      if (existing) {
        throw new ConflictException(
          `An administrator with the email "${payload.email}" already exists`,
        );
      }
    }

    if (payload.password) {
      payload.passwordHash = await bcrypt.hash(payload.password as string, 10);
      delete payload.password;
      delete payload.passwordConfirm;
    }

    if (payload.refreshTokenHash === undefined) {
      payload.refreshTokenHash = null;
    }

    if (payload.companyCode) {
      const company = await this.companyRepo.findOneBy({
        companyCode: payload.companyCode as string,
      });
      if (!company) {
        throw new NotFoundException(
          `Company with code "${payload.companyCode}" not found`,
        );
      }
      payload.company = company;
      delete payload.companyCode;
    }

    if (creatorUid) {
      payload.createdBy = await this.resolveVcsAdmin(creatorUid);
    }

    const entity = this.repo.create(payload as Partial<CompanyAdmin>);
    const saved = await this.repo.save(entity);
    return this.findOne(String(saved.id));
  }

  async findAll() {
    return this.repo.find({
      relations: { company: true, createdBy: true, updatedBy: true },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    const item = await this.repo.findOne({
      where: { id: numericId as any },
      relations: { company: true, createdBy: true, updatedBy: true },
    });
    if (!item) throw new NotFoundException('CompanyAdmin not found');
    return item;
  }

  async update(
    id: string,
    updateCompanyAdminDto: UpdateCompanyAdminDto,
    updaterUid?: string,
  ) {
    const admin = await this.findOne(id);

    const payload: Record<string, unknown> = {
      ...updateCompanyAdminDto,
    };

    delete payload.email;
    delete payload.password;
    delete payload.passwordConfirm;
    delete payload.passwordHash;

    const companyCode = payload.companyCode as string | undefined;
    if (companyCode !== undefined) {
      if (companyCode) {
        const company = await this.companyRepo.findOneBy({ companyCode });
        if (!company) {
          throw new NotFoundException(
            `Company with code "${companyCode}" not found`,
          );
        }
        admin.company = company;
      } else {
        admin.company = null;
      }
      delete payload.companyCode;
    }

    if (updaterUid) {
      admin.updatedBy = await this.resolveVcsAdmin(updaterUid);
    }

    Object.assign(admin, payload as Partial<CompanyAdmin>);

    await this.repo.save(admin);
    return this.findOne(id);
  }

  async setActiveStatus(id: string, isActive: boolean, updaterUid?: string) {
    const item = await this.findOne(id);
    item.isActive = isActive;
    if (updaterUid) {
      item.updatedBy = await this.resolveVcsAdmin(updaterUid);
    }
    await this.repo.save(item);
    return this.findOne(id);
  }

  async toggleActiveStatus(id: string, updaterUid?: string) {
    const item = await this.findOne(id);
    item.isActive = !item.isActive;
    if (updaterUid) {
      item.updatedBy = await this.resolveVcsAdmin(updaterUid);
    }
    await this.repo.save(item);
    return this.findOne(id);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
    return { deleted: true };
  }

  async findByEmail(email: string): Promise<CompanyAdmin | null> {
    return this.repo.findOne({
      where: { email },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        passwordHash: true,
        role: true,
        isActive: true,
        emailVerification: true,
        refreshTokenHash: true,
      },
    });
  }

  async findByEmailForPasswordReset(
    email: string,
  ): Promise<CompanyAdmin | null> {
    return this.repo.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordResetTokenHash: true,
        passwordResetExpires: true,
      },
    });
  }

  async setPasswordResetToken(
    id: string,
    hashedToken: string,
    expiresAt: Date,
  ): Promise<void> {
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    await this.repo.update({ id: numericId as any }, {
      passwordResetTokenHash: hashedToken,
      passwordResetExpires: expiresAt,
    });
  }

  async clearPasswordResetToken(id: string): Promise<void> {
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    await this.repo.update({ id: numericId as any }, {
      passwordResetTokenHash: null,
      passwordResetExpires: null,
    });
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    await this.repo.update({ id: numericId as any }, { passwordHash });
  }

  async updateRefreshToken(
    id: string,
    refreshToken: string | null,
  ): Promise<void> {
    let hashedRt: string | null = null;
    if (refreshToken) {
      hashedRt = await bcrypt.hash(refreshToken, 10);
    }
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    await this.repo.update({ id: numericId as any }, { refreshTokenHash: hashedRt });
  }

  async findOneWithRefreshToken(id: string): Promise<CompanyAdmin | null> {
    const numericId = /^\d+$/.test(id) ? parseInt(id, 10) : id;
    return this.repo.findOne({
      where: { id: numericId as any },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
        refreshTokenHash: true,
      },
    });
  }
}
