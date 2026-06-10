import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { IdentityResolverService } from '../services/identity-resolver.service';
import { Request } from 'express';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly identityResolverService: IdentityResolverService,
  ) {
    super({
      jwtFromRequest: (req: Request) => {
        let token = null;
        if (req && req.cookies) {
          token = req.cookies['access_token'];
        }
        return token;
      },
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') || 'your-super-secret-key-here',
    });
  }

  /**
   * Validate decoded JWT payload.
   * Passport automatically attaches the returned value to the Request object as `req.user`.
   */
  async validate(payload: JwtPayload): Promise<any> {
    try {
      const user = await this.identityResolverService.findUserByIdAndRole(
        payload.sub,
        payload.role,
      );
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User is inactive or does not exist');
      }
      return user;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
