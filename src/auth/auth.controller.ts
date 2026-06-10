import {
  Controller,
  Get,
  Post,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RefreshJwtAuthGuard } from './guards/refresh-jwt-auth.guard';
import { GetUser } from './decorators/get-user.decorator';
import { ValidatedRefreshUser } from './strategies/refresh-jwt.strategy';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as Express from 'express';
import {
  setAuthCookies,
  clearAuthCookies,
} from './helpers/auth-cookies.helper';

/**
 * Shared session endpoints (any authenticated role).
 * Role-specific login/signup/forgot-password:
 * - /vcs-admin/auth/*
 * - /company-admin/auth/*
 */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current authenticated user (any role)' })
  async getProfile(@GetUser() user: Record<string, unknown>) {
    return user;
  }

  @Post('refresh')
  @UseGuards(RefreshJwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate tokens (any role)' })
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
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log out (any role)' })
  async logout(
    @GetUser() user: { uid: string; role: string },
    @Res({ passthrough: true }) res: Express.Response,
  ) {
    await this.authService.logout(user.uid, user.role);
    clearAuthCookies(res);
    return { success: true, message: 'Logged out successfully' };
  }
}
