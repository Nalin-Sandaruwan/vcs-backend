import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ValidatedRefreshUser } from '../strategies/refresh-jwt.strategy';

@Injectable()
export class RefreshJwtAuthGuard extends AuthGuard('jwt-refresh') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest<TUser = ValidatedRefreshUser>(
    err: unknown,
    user: TUser | null | undefined,
    info: unknown,
  ): TUser {
    if (err || !user) {
      throw (
        err || new UnauthorizedException('Refresh token is missing or invalid')
      );
    }
    return user;
  }
}
