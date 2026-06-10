import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateVcsAdminDto } from './dto/create-vcs-admin.dto';
import { UpdateVcsAdminDto } from './dto/update-vcs-admin.dto';
import { VcsAdmin, UserRole } from './entities/vcs-admin.entity';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class VcsAdminService {
  constructor(
    @InjectRepository(VcsAdmin)
    private readonly vcsAdminRepository: Repository<VcsAdmin>,
    private readonly configService: ConfigService,
  ) {}

  async create(createVcsAdminDto: CreateVcsAdminDto): Promise<VcsAdmin> {
    const { password, passwordConfirm, ...rest } = createVcsAdminDto;

    if (password !== passwordConfirm) {
      throw new BadRequestException(
        'Password and password confirmation do not match',
      );
    }

    const existing = await this.vcsAdminRepository.findOne({
      where: { email: createVcsAdminDto.email },
    });
    if (existing) {
      throw new ConflictException('A VCS admin with this email already exists');
    }

    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
      10,
    );
    const hashed = await bcrypt.hash(password, saltRounds);

    const admin = this.vcsAdminRepository.create({
      ...rest,
      passwordHash: hashed,
      role: rest.role ?? UserRole.VCS_ADMIN,
      emailVerification: rest.emailVerification ?? false,
    });
    return await this.vcsAdminRepository.save(admin);
  }

  async findByEmail(email: string): Promise<VcsAdmin | null> {
    return await this.vcsAdminRepository.findOne({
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
  ): Promise<VcsAdmin | null> {
    return this.vcsAdminRepository.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordResetTokenHash: true,
        passwordResetExpires: true,
      },
    });
  }

  async findByEmailForVerification(email: string): Promise<VcsAdmin | null> {
    return this.vcsAdminRepository.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        emailVerification: true,
        emailVerificationTokenHash: true,
        emailVerificationExpires: true,
      },
    });
  }

  async setEmailVerificationToken(
    id: string,
    hashedToken: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.vcsAdminRepository.update({ id: id as any }, {
      emailVerificationTokenHash: hashedToken,
      emailVerificationExpires: expiresAt,
    });
  }

  async markEmailVerified(id: string): Promise<void> {
    await this.vcsAdminRepository.update({ id: id as any }, {
      emailVerification: true,
      emailVerificationTokenHash: null,
      emailVerificationExpires: null,
    });
  }

  async setPasswordResetToken(
    id: string,
    hashedToken: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.vcsAdminRepository.update({ id: id as any }, {
      passwordResetTokenHash: hashedToken,
      passwordResetExpires: expiresAt,
    });
  }

  async clearPasswordResetToken(id: string): Promise<void> {
    await this.vcsAdminRepository.update({ id: id as any }, {
      passwordResetTokenHash: null,
      passwordResetExpires: null,
    });
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.vcsAdminRepository.update({ id: id as any }, { passwordHash });
  }

  async findAll(): Promise<VcsAdmin[]> {
    return await this.vcsAdminRepository.find();
  }

  async findOne(id: string): Promise<VcsAdmin> {
    return await this.vcsAdminRepository.findOneOrFail({ where: { id: id as any } });
  }

  async findOneWithRefreshToken(id: string): Promise<VcsAdmin | null> {
    return await this.vcsAdminRepository.findOne({
      where: { id: id as any },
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

  async updateRefreshToken(
    userId: string,
    refreshToken: string | null,
  ): Promise<void> {
    let hashedRt: string | null = null;
    if (refreshToken) {
      const saltRounds = parseInt(
        this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
        10,
      );
      hashedRt = await bcrypt.hash(refreshToken, saltRounds);
    }
    await this.vcsAdminRepository.update({ id: userId as any }, { refreshTokenHash: hashedRt });
  }

  async update(id: string, updateVcsAdminDto: UpdateVcsAdminDto): Promise<VcsAdmin> {
    const allowedUpdates: Record<string, unknown> = { ...updateVcsAdminDto };
    delete allowedUpdates.email;
    delete allowedUpdates.password;
    delete allowedUpdates.passwordConfirm;
    delete allowedUpdates.passwordHash;
    await this.vcsAdminRepository.update({ id: id as any }, allowedUpdates);
    return this.findOne(id);
  }

  async setActiveStatus(id: string, isActive: boolean): Promise<VcsAdmin> {
    await this.vcsAdminRepository.update({ id: id as any }, { isActive });
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const admin = await this.vcsAdminRepository.findOne({
      where: { id: id as any },
      relations: { companies: true, businessCategories: true },
    });

    if (!admin) {
      throw new NotFoundException('VCS admin not found');
    }

    if (
      (admin.companies && admin.companies.length > 0) ||
      (admin.businessCategories && admin.businessCategories.length > 0)
    ) {
      throw new ConflictException(
        'This VCS admin cannot be deleted because they have associated registered companies or business categories.',
      );
    }

    await this.vcsAdminRepository.remove(admin);
  }
}
