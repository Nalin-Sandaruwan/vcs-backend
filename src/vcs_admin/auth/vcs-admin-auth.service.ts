import { Injectable, UnauthorizedException } from '@nestjs/common';
import { VcsAdminService } from '../vcs-admin.service';
import { AuthService } from '../../auth/auth.service';
import { LoginDto } from '../../auth/dto/login.dto';
import { ForgotPasswordDto } from '../../auth/dto/forgot-password.dto';
import { ResetPasswordDto } from '../../auth/dto/reset-password.dto';
import { VerifyEmailDto } from '../../auth/dto/verify-email.dto';
import { ResendVerificationDto } from '../../auth/dto/resend-verification.dto';
import { CreateVcsAdminDto } from '../dto/create-vcs-admin.dto';
import { AUTH_ROLE } from '../../auth/constants/auth-role';
import { UserRole } from '../entities/vcs-admin.entity';

@Injectable()
export class VcsAdminAuthService {
  constructor(
    private readonly vcsAdminService: VcsAdminService,
    private readonly authService: AuthService,
  ) {}

  async login(dto: LoginDto) {
    const admin = await this.vcsAdminService.findByEmail(dto.email);
    if (!admin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    this.authService.assertRole(admin.role, AUTH_ROLE.VCS_ADMIN);
    this.authService.assertActive(admin.isActive);

    const valid = await this.authService.comparePassword(
      dto.password,
      admin.passwordHash,
    );
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!admin.emailVerification) {
      await this.sendVerificationEmail(dto.email);
      this.authService.assertEmailVerified(false);
    }

    const user = this.authService.sanitizeUser(
      admin as unknown as Record<string, unknown>,
      AUTH_ROLE.VCS_ADMIN,
      String(admin.id),
    );
    return this.authService.login(user);
  }

  async signup(dto: CreateVcsAdminDto) {
    const admin = await this.vcsAdminService.create({
      ...dto,
      role: UserRole.VCS_ADMIN,
      emailVerification: false,
    });

    await this.sendVerificationEmail(admin.email);

    return {
      emailVerificationRequired: true,
      email: admin.email,
      message:
        'Account created. Please check your email and verify your address before logging in.',
    };
  }

  async sendVerificationEmail(email: string) {
    const admin = await this.vcsAdminService.findByEmailForVerification(email);
    if (!admin || admin.emailVerification) {
      return {
        message:
          'If an account exists for this email, a verification code has been sent.',
      };
    }

    return this.authService.sendEmailVerificationOtp(email, async (hashed, expires) => {
      await this.vcsAdminService.setEmailVerificationToken(
        String(admin.id),
        hashed,
        expires,
      );
    });
  }

  async resendVerification(dto: ResendVerificationDto) {
    return this.sendVerificationEmail(dto.email);
  }

  async verifyEmail(dto: VerifyEmailDto) {
    return this.authService.verifyEmailWithOtp(
      dto,
      async (email) => {
        const admin =
          await this.vcsAdminService.findByEmailForVerification(email);
        if (!admin) return null;
        return {
          id: String(admin.id),
          emailVerification: admin.emailVerification,
          emailVerificationTokenHash: admin.emailVerificationTokenHash,
          emailVerificationExpires: admin.emailVerificationExpires,
        };
      },
      (id) => this.vcsAdminService.markEmailVerified(id),
    );
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const admin = await this.vcsAdminService.findByEmailForPasswordReset(
      dto.email,
    );
    if (!admin) {
      return {
        message:
          'If an account exists for this email, a password reset link has been sent.',
      };
    }

    return this.authService.sendForgotPasswordOtp(dto.email, async (hashed, expires) => {
      await this.vcsAdminService.setPasswordResetToken(
        String(admin.id),
        hashed,
        expires,
      );
    });
  }

  async resetPassword(dto: ResetPasswordDto) {
    return this.authService.resetPasswordWithOtp(
      dto,
      AUTH_ROLE.VCS_ADMIN,
      async (email) => {
        const admin =
          await this.vcsAdminService.findByEmailForPasswordReset(email);
        if (!admin) return null;
        return {
          id: String(admin.id),
          passwordResetTokenHash: admin.passwordResetTokenHash,
          passwordResetExpires: admin.passwordResetExpires,
        };
      },
      (id, hash) => this.vcsAdminService.updatePasswordHash(id, hash),
      (id) => this.vcsAdminService.clearPasswordResetToken(id),
    );
  }
}
