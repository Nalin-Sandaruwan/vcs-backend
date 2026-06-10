import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { CompanyAdminService } from '../company_admin.service';
import { AuthService } from '../../auth/auth.service';
import { LoginDto } from '../../auth/dto/login.dto';
import { ForgotPasswordDto } from '../../auth/dto/forgot-password.dto';
import { ResetPasswordDto } from '../../auth/dto/reset-password.dto';
import { CreateCompanyAdminDto } from '../dto/create-company_admin.dto';
import { AUTH_ROLE } from '../../auth/constants/auth-role';
import { UserRole } from '../entities/company_admin.entity';

@Injectable()
export class CompanyAdminAuthService {
  constructor(
    private readonly companyAdminService: CompanyAdminService,
    private readonly authService: AuthService,
  ) {}

  async login(dto: LoginDto) {
    const admin = await this.companyAdminService.findByEmail(dto.email);
    if (!admin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    this.authService.assertRole(admin.role, AUTH_ROLE.COMPANY_ADMIN);
    this.authService.assertActive(admin.isActive);

    const valid = await this.authService.comparePassword(
      dto.password,
      admin.passwordHash,
    );
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = this.authService.sanitizeUser(
      admin as unknown as Record<string, unknown>,
      AUTH_ROLE.COMPANY_ADMIN,
      String(admin.id),
    );
    return this.authService.login(user);
  }

  async signup(dto: CreateCompanyAdminDto) {
    if (!dto.companyCode) {
      throw new BadRequestException('companyCode is required for signup');
    }
    if (dto.password !== dto.passwordConfirm) {
      throw new BadRequestException(
        'Password and password confirmation do not match',
      );
    }

    const created = await this.companyAdminService.create({
      ...dto,
      isActive: dto.isActive ?? true,
      emailVerification: dto.emailVerification ?? false,
    });
    const admin = Array.isArray(created) ? created[0] : created;

    const user = this.authService.sanitizeUser(
      admin as unknown as Record<string, unknown>,
      AUTH_ROLE.COMPANY_ADMIN,
      String(admin.id),
    );
    return this.authService.login(user);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const admin = await this.companyAdminService.findByEmailForPasswordReset(
      dto.email,
    );
    if (!admin) {
      return {
        message:
          'If an account exists for this email, a password reset code has been sent.',
      };
    }

    return this.authService.sendForgotPasswordOtp(dto.email, async (hashed, expires) => {
      await this.companyAdminService.setPasswordResetToken(
        String(admin.id),
        hashed,
        expires,
      );
    });
  }

  async resetPassword(dto: ResetPasswordDto) {
    return this.authService.resetPasswordWithOtp(
      dto,
      AUTH_ROLE.COMPANY_ADMIN,
      async (email) => {
        const admin =
          await this.companyAdminService.findByEmailForPasswordReset(email);
        if (!admin) return null;
        return {
          id: String(admin.id),
          passwordResetTokenHash: admin.passwordResetTokenHash,
          passwordResetExpires: admin.passwordResetExpires,
        };
      },
      (id, hash) => this.companyAdminService.updatePasswordHash(id, hash),
      (id) => this.companyAdminService.clearPasswordResetToken(id),
    );
  }
}
