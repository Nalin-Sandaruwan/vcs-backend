import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { User } from '../user/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Validate a user's credentials (email and password).
   */
  async validateUser(email: string, pass: string): Promise<User> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('This account has been deactivated');
    }

    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Exclude passwordHash and refreshTokenHash from returned user object
    const { passwordHash, refreshTokenHash, ...result } = user;
    return result as User;
  }

  /**
   * Helper method to generate access and refresh tokens.
   */
  async getTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('JWT_SECRET') ||
          'your-super-secret-key-here',
        expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN') ||
          '15m') as unknown as JwtSignOptions['expiresIn'],
      }),
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          'your-super-secret-refresh-key-here',
        expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ||
          '7d') as unknown as JwtSignOptions['expiresIn'],
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Authenticate a user, generate both tokens, and save the hashed refresh token.
   */
  async login(user: User) {
    const tokens = await this.getTokens(user.uid, user.email, user.role);

    // Save refresh token hash in DB
    await this.userService.updateRefreshToken(user.uid, tokens.refreshToken);

    return {
      ...tokens,
      user,
    };
  }

  /**
   * Invalidate stored refresh token on logout.
   */
  async logout(userId: string) {
    await this.userService.updateRefreshToken(userId, null);
    return { success: true, message: 'Logged out successfully' };
  }

  /**
   * Validate and rotate the refresh token.
   */
  async refreshTokens(userId: string, refreshToken: string) {
    // 1. Fetch user and explicitly check if refresh token hash exists
    const user = await this.userService.findOneWithRefreshToken(userId);
    if (!user || !user.isActive || !user.refreshTokenHash) {
      throw new ForbiddenException('Access Denied: Inactive session or user');
    }

    // 2. Match received refresh token against the stored hash
    const rtMatches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!rtMatches) {
      throw new ForbiddenException('Access Denied: Invalid session');
    }

    // 3. Generate new pair of tokens
    const tokens = await this.getTokens(user.uid, user.email, user.role);

    // 4. Update stored refresh token in DB
    await this.userService.updateRefreshToken(user.uid, tokens.refreshToken);

    return tokens;
  }
}
