import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { User } from '../../user/entities/user.entity';
import { AuthService } from '../auth.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../user/user.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // 1. Try to validate with the default access token first
    try {
      const result = super.canActivate(context);
      const isValid = result instanceof Promise ? await result : result;
      if (isValid) {
        return true;
      }
    } catch (err) {
      // Access token validation failed or is missing. Proceed to silent refresh attempt.
    }

    // 2. Extract the refresh token from secure cookies
    const refreshToken = request.cookies?.['refresh_token'];
    if (!refreshToken) {
      throw new UnauthorizedException(
        'Authentication token is missing or invalid',
      );
    }

    try {
      // 3. Verify the refresh token signature & expiration
      const refreshSecret =
        this.configService.get<string>('JWT_REFRESH_SECRET') ||
        'your-super-secret-refresh-key-here';
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: refreshSecret,
      });

      // 4. Validate and rotate tokens in the database
      const newTokens = await this.authService.refreshTokens(
        payload.sub,
        refreshToken,
      );

      // 5. Update secure HttpOnly cookies in the response
      const isProd = process.env.NODE_ENV === 'production';
      response.cookie('access_token', newTokens.accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 15 * 60 * 1000, // 15 minutes
      });

      response.cookie('refresh_token', newTokens.refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      // 6. Retrieve the user details and attach to request context for downstream handlers/decorators
      const user = await this.userService.findOne(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User is inactive or does not exist');
      }

      request.user = user;
      return true;
    } catch (refreshErr) {
      throw new UnauthorizedException('Session expired. Please log in again.');
    }
  }

  handleRequest<TUser = User>(
    err: unknown,
    user: TUser | null | undefined,
    info: unknown,
  ): TUser {
    if (err || !user) {
      throw (
        err ||
        new UnauthorizedException('Authentication token is missing or invalid')
      );
    }
    return user;
  }
}
