import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomInt } from 'crypto';
import * as bcrypt from 'bcrypt';

export type OtpPurpose = 'password_reset' | 'email_verification';

@Injectable()
export class OtpService {
  private readonly otpLength = 6;

  constructor(private readonly configService: ConfigService) {}

  /** 6-digit OTP for email; stored as bcrypt hash in existing token hash columns. */
  createOtp(expiresInMs: number): {
    plainOtp: string;
    hashedOtp: string;
    expiresAt: Date;
  } {
    const max = 10 ** this.otpLength;
    const code = randomInt(0, max).toString().padStart(this.otpLength, '0');
    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
      10,
    );
    const hashedOtp = bcrypt.hashSync(code, saltRounds);
    const expiresAt = new Date(Date.now() + expiresInMs);
    return { plainOtp: code, hashedOtp, expiresAt };
  }

  createPasswordResetOtp() {
    return this.createOtp(10 * 60 * 1000);
  }

  createEmailVerificationOtp() {
    return this.createOtp(15 * 60 * 1000);
  }

  verifyOtp(plainOtp: string, hashedOtp: string): boolean {
    const normalized = plainOtp.replace(/\D/g, '').padStart(this.otpLength, '0');
    if (normalized.length !== this.otpLength) {
      return false;
    }
    return bcrypt.compareSync(normalized, hashedOtp);
  }
}
