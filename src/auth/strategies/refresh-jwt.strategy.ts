import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import * as Express from 'express';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export class ValidatedRefreshUser {
  userId: string;
  email: string;
  role: string;
  refreshToken: string;
}

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: (req: Express.Request) => {
        let token = null;
        if (req && req.cookies) {
          token = req.cookies['refresh_token'];
        }
        return token;
      },
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_REFRESH_SECRET') ||
        'your-super-secret-refresh-key-here',
      passReqToCallback: true,
    });
  }

  /**
   * Validate the decoded refresh token.
   * By passing the request, we can also extract the raw refresh token for database validation.
   */
  async validate(
    req: Express.Request,
    payload: JwtPayload,
  ): Promise<ValidatedRefreshUser> {
    const refreshToken = req.cookies['refresh_token'];
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      refreshToken,
    };
  }
}
