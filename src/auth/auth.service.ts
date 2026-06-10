import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IdentityResolverService } from './services/identity-resolver.service';
import { OtpService } from './services/otp.service';
import { MailService } from './services/mail.service';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { AUTH_ROLE, AuthRole } from './constants/auth-role';
import * as bcrypt from 'bcrypt';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  role: AuthRole;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  [key: string]: unknown;
}

interface OtpRecord {
  id: string;
  otpHash: string | null;
  otpExpires: Date | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly identityResolverService: IdentityResolverService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly otpService: OtpService,
    private readonly mailService: MailService,
  ) {}

  sanitizeUser(
    user: Record<string, unknown>,
    role: AuthRole,
    id: string,
  ): AuthenticatedUser {
    const {
      passwordHash,
      refreshTokenHash,
      passwordResetTokenHash,
      emailVerificationTokenHash,
      ...rest
    } = user;
    return {
      ...rest,
      uid: id,
      role,
    } as AuthenticatedUser;
  }

  async getTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('JWT_SECRET') ||
          'your-super-secret-key-here',
        expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN') ||
          '15m') as unknown as JwtSignOptions['expiresIn'],
      }),
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          'your-super-secret-refresh-key-here',
        expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ||
          '7d') as unknown as JwtSignOptions['expiresIn'],
      }),
    ]);

    return { accessToken, refreshToken };
  }

  async login(user: AuthenticatedUser) {
    const tokens = await this.getTokens(user.uid, user.email, user.role);
    await this.identityResolverService.updateRefreshToken(
      user.uid,
      user.role,
      tokens.refreshToken,
    );
    return { ...tokens, user };
  }

  async logout(userId: string, role: string) {
    await this.identityResolverService.updateRefreshToken(userId, role, null);
    return { success: true, message: 'Logged out successfully' };
  }

  async refreshTokens(userId: string, role: string, refreshToken: string) {
    const user = await this.identityResolverService.findOneWithRefreshToken(
      userId,
      role,
    );
    if (!user || !user.isActive || !user.refreshTokenHash) {
      throw new ForbiddenException('Access Denied: Inactive session or user');
    }

    const rtMatches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!rtMatches) {
      throw new ForbiddenException('Access Denied: Invalid session');
    }

    const tokens = await this.getTokens(user.uid, user.email, user.role);
    await this.identityResolverService.updateRefreshToken(
      user.uid,
      user.role,
      tokens.refreshToken,
    );
    return tokens;
  }

  async comparePassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  hashPassword(password: string): Promise<string> {
    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
      10,
    );
    return bcrypt.hash(password, saltRounds);
  }

  private assertOtpValid(plainOtp: string, record: OtpRecord | null): void {
    if (
      !record?.otpHash ||
      !record.otpExpires ||
      record.otpExpires < new Date()
    ) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const valid = this.otpService.verifyOtp(plainOtp, record.otpHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }
  }

  async sendForgotPasswordOtp(
    email: string,
    setOtp: (hashed: string, expires: Date) => Promise<void>,
  ): Promise<{ message: string }> {
    const { plainOtp, hashedOtp, expiresAt } =
      this.otpService.createPasswordResetOtp();
    await setOtp(hashedOtp, expiresAt);
    await this.mailService.sendOtpEmail(email, plainOtp, 'password_reset');
    return {
      message:
        'If an account exists for this email, a password reset code has been sent.',
    };
  }

  async resetPasswordWithOtp(
    dto: ResetPasswordDto,
    role: AuthRole,
    findForReset: (email: string) => Promise<{
      id: string;
      passwordResetTokenHash: string | null;
      passwordResetExpires: Date | null;
    } | null>,
    updatePassword: (id: string, passwordHash: string) => Promise<void>,
    clearReset: (id: string) => Promise<void>,
  ): Promise<{ message: string }> {
    if (dto.password !== dto.passwordConfirm) {
      throw new BadRequestException(
        'Password and password confirmation do not match',
      );
    }

    const account = await findForReset(dto.email);
    this.assertOtpValid(dto.otp, account
      ? {
          id: account.id,
          otpHash: account.passwordResetTokenHash,
          otpExpires: account.passwordResetExpires,
        }
      : null);

    const passwordHash = await this.hashPassword(dto.password);
    await updatePassword(account!.id, passwordHash);
    await clearReset(account!.id);
    await this.identityResolverService.updateRefreshToken(
      account!.id,
      role,
      null,
    );

    return { message: 'Password has been reset successfully' };
  }

  assertActive(isActive: boolean): void {
    if (!isActive) {
      throw new UnauthorizedException('This account has been deactivated');
    }
  }

  assertEmailVerified(emailVerification: boolean): void {
    if (!emailVerification) {
      throw new HttpException(
        {
          statusCode: HttpStatus.FORBIDDEN,
          message:
            'Your email is not verified yet. A new verification code has been sent to your inbox.',
          error: 'EMAIL_NOT_VERIFIED',
        },
        HttpStatus.FORBIDDEN,
      );
    }
  }

  async sendEmailVerificationOtp(
    email: string,
    setOtp: (hashed: string, expires: Date) => Promise<void>,
  ): Promise<{ message: string }> {
    const { plainOtp, hashedOtp, expiresAt } =
      this.otpService.createEmailVerificationOtp();
    await setOtp(hashedOtp, expiresAt);
    await this.mailService.sendOtpEmail(email, plainOtp, 'email_verification');
    return {
      message:
        'If an account exists for this email, a verification code has been sent.',
    };
  }

  async verifyEmailWithOtp(
    dto: VerifyEmailDto,
    findForVerification: (email: string) => Promise<{
      id: string;
      emailVerification: boolean;
      emailVerificationTokenHash: string | null;
      emailVerificationExpires: Date | null;
    } | null>,
    markVerified: (id: string) => Promise<void>,
  ): Promise<{ message: string }> {
    const account = await findForVerification(dto.email);
    if (!account) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    if (account.emailVerification) {
      return { message: 'Email is already verified. You can log in.' };
    }

    this.assertOtpValid(dto.otp, {
      id: account.id,
      otpHash: account.emailVerificationTokenHash,
      otpExpires: account.emailVerificationExpires,
    });

    await markVerified(account.id);
    return { message: 'Email verified successfully. You can now log in.' };
  }

  assertRole(actual: string, expected: AuthRole): void {
    if (actual !== expected) {
      throw new UnauthorizedException('Invalid email or password');
    }
  }
}
