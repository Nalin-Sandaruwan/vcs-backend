import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { User } from '../../user/entities/user.entity';

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest<TUser = User>(
    err: unknown,
    user: TUser | null | undefined,
    info: unknown,
  ): TUser {
    if (err || !user) {
      throw err || new UnauthorizedException('Invalid email or password');
    }
    return user;
  }
}
