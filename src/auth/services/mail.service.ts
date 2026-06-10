import { Injectable, Logger } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import * as nodemailer from 'nodemailer';

import { OtpPurpose } from './otp.service';



@Injectable()

export class MailService {

  private readonly logger = new Logger(MailService.name);



  constructor(private readonly configService: ConfigService) {}



  async sendOtpEmail(

    email: string,

    otp: string,

    purpose: OtpPurpose,

  ): Promise<void> {

    const subjects: Record<OtpPurpose, string> = {

      password_reset: 'Your password reset code',

      email_verification: 'Your email verification code',

    };



    const intros: Record<OtpPurpose, string> = {

      password_reset:

        'Use this one-time code to reset your password. It expires in 10 minutes.',

      email_verification:

        'Use this one-time code to verify your email address. It expires in 15 minutes.',

    };



    const subject = subjects[purpose];

    const intro = intros[purpose];

    const text = `${intro}\n\nYour code: ${otp}\n\nIf you did not request this, ignore this email.`;

    const html = `<p>${intro}</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px">${otp}</p><p>If you did not request this, ignore this email.</p>`;



    const host = this.configService.get<string>('MAIL_HOST');

    const user = this.configService.get<string>('MAIL_USER');

    const pass = this.configService.get<string>('MAIL_PASSWORD');



    if (!host || !user || !pass) {

      this.logger.warn(

        `Mail not configured. OTP for ${email} (${purpose}): ${otp}`,

      );

      return;

    }



    const transporter = nodemailer.createTransport({

      host,

      port: parseInt(this.configService.get<string>('MAIL_PORT') || '587', 10),

      secure: this.configService.get<string>('MAIL_SECURE') === 'true',

      auth: { user, pass },

    });



    await transporter.sendMail({

      from: this.configService.get<string>('MAIL_FROM') || user,

      to: email,

      subject,

      text,

      html,

    });

  }

}


