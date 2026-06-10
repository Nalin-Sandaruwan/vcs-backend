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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import * as Express from 'express';
import { CompanyAdminAuthService } from './company-admin-auth.service';
import { LoginDto } from '../../auth/dto/login.dto';
import { ForgotPasswordDto } from '../../auth/dto/forgot-password.dto';
import { ResetPasswordDto } from '../../auth/dto/reset-password.dto';
import { CreateCompanyAdminDto } from '../dto/create-company_admin.dto';
import { AuthService } from '../../auth/auth.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RefreshJwtAuthGuard } from '../../auth/guards/refresh-jwt-auth.guard';
import { GetUser } from '../../auth/decorators/get-user.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { AUTH_ROLE } from '../../auth/constants/auth-role';
import { ValidatedRefreshUser } from '../../auth/strategies/refresh-jwt.strategy';
import {
  setAuthCookies,
  clearAuthCookies,
} from '../../auth/helpers/auth-cookies.helper';

@ApiTags('company-admin-auth')
@Controller('company-admin/auth')
export class CompanyAdminAuthController {
  constructor(
    private readonly companyAdminAuthService: CompanyAdminAuthService,
    private readonly authService: AuthService,
  ) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new company admin' })
  async signup(
    @Body() dto: CreateCompanyAdminDto,
    @Res({ passthrough: true }) res: Express.Response,
  ) {
    const result = await this.companyAdminAuthService.signup(dto);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Company admin login' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Express.Response,
  ) {
    const result = await this.companyAdminAuthService.login(dto);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request company admin password reset email' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.companyAdminAuthService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset company admin password with token' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.companyAdminAuthService.resetPassword(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
  @ApiOperation({ summary: 'Get current company admin profile' })
  getMe(@GetUser() user: Record<string, unknown>) {
    return user;
  }

  @Post('refresh')
  @UseGuards(RefreshJwtAuthGuard, RolesGuard)
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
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
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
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
