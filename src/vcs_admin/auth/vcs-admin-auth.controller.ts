import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import * as Express from 'express';
import { VcsAdminAuthService } from './vcs-admin-auth.service';
import { LoginDto } from '../../auth/dto/login.dto';
import { ForgotPasswordDto } from '../../auth/dto/forgot-password.dto';
import { ResetPasswordDto } from '../../auth/dto/reset-password.dto';
import { CreateVcsAdminDto } from '../dto/create-vcs-admin.dto';
import { VerifyEmailDto } from '../../auth/dto/verify-email.dto';
import { ResendVerificationDto } from '../../auth/dto/resend-verification.dto';
import { AuthService } from '../../auth/auth.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RefreshJwtAuthGuard } from '../../auth/guards/refresh-jwt-auth.guard';
import { GetUser } from '../../auth/decorators/get-user.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole, VcsAdmin } from '../entities/vcs-admin.entity';
import { ValidatedRefreshUser } from '../../auth/strategies/refresh-jwt.strategy';
import {
  setAuthCookies,
  clearAuthCookies,
} from '../../auth/helpers/auth-cookies.helper';

@ApiTags('vcs-admin-auth')
@Controller('vcs-admin/auth')
export class VcsAdminAuthController {
  constructor(
    private readonly vcsAdminAuthService: VcsAdminAuthService,
    private readonly authService: AuthService,
  ) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new VCS admin' })
  async signup(@Body() dto: CreateVcsAdminDto) {
    return this.vcsAdminAuthService.signup(dto);
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify VCS admin email with OTP from email' })
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.vcsAdminAuthService.verifyEmail(dto);
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend VCS admin email verification OTP' })
  async resendVerification(@Body() dto: ResendVerificationDto) {
    return this.vcsAdminAuthService.resendVerification(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'VCS admin login' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Express.Response,
  ) {
    const result = await this.vcsAdminAuthService.login(dto);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request VCS admin password reset OTP' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.vcsAdminAuthService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset VCS admin password with OTP' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.vcsAdminAuthService.resetPassword(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Get current VCS admin profile' })
  getMe(@GetUser() user: VcsAdmin) {
    return user;
  }

  @Post('refresh')
  @UseGuards(RefreshJwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @HttpCode(HttpStatus.OK)
  async refresh(
    @GetUser() user: ValidatedRefreshUser,
    @Res({ passthrough: true }) res: Express.Response,
  ) {
    const tokens = await this.authService.refreshTokens(
      user.userId,
      user.role,
      user.refreshToken,
    );
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { success: true };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @HttpCode(HttpStatus.OK)
  async logout(
    @GetUser() user: { uid: string; role: string },
    @Res({ passthrough: true }) res: Express.Response,
  ) {
    await this.authService.logout(user.uid, user.role);
    clearAuthCookies(res);
    return { success: true, message: 'Logged out successfully' };
  }
}
