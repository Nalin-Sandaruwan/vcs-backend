import {
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserRole } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {}

  /** Create a new user */
  async create(createUserDto: CreateUserDto): Promise<User> {
    const { password, passwordConfirm, ...rest } = createUserDto;

    // Validate that password and confirmation match
    if (password !== passwordConfirm) {
      throw new BadRequestException(
        'Password and password confirmation do not match',
      );
    }

    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });
    // Check for existing user with the same email
    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    // Use configured salt rounds or default to 10
    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
      10,
    );
    const hashed = await bcrypt.hash(password, saltRounds);

    const user = this.userRepository.create({
      ...rest,
      passwordHash: hashed,
      // Ensure a default role if none provided
      role: rest.role ?? UserRole.COMPANY_ADMIN,
    });
    return await this.userRepository.save(user);
  }

  /** Find a user by their email (with passwordHash explicitly selected for verification) */
  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email },
      select: {
        uid: true,
        firstName: true,
        lastName: true,
        email: true,
        passwordHash: true,
        role: true,
        isActive: true,
        emailVerification: true,
        refreshTokenHash: true,
      },
    });
  }

  /** Retrieve all users */
  async findAll(): Promise<User[]> {
    return await this.userRepository.find();
  }

  /** Retrieve a single user by id */
  async findOne(id: string): Promise<User> {
    return await this.userRepository.findOneOrFail({ where: { uid: id } });
  }

  /** Retrieve a user by id, explicitly selecting refreshTokenHash */
  async findOneWithRefreshToken(id: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { uid: id },
      select: {
        uid: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
        refreshTokenHash: true,
      },
    });
  }

  /** Update stored refresh token hash (or clear it on logout) */
  async updateRefreshToken(
    userId: string,
    refreshToken: string | null,
  ): Promise<void> {
    let hashedRt: string | null = null;
    if (refreshToken) {
      const saltRounds = parseInt(
        this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
        10,
      );
      hashedRt = await bcrypt.hash(refreshToken, saltRounds);
    }
    await this.userRepository.update(userId, { refreshTokenHash: hashedRt });
  }

  /** Update an existing user */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    // Disallow changing email and phoneNumber via update
    const allowedUpdates = { ...updateUserDto };
    delete allowedUpdates.email;
    delete allowedUpdates.phoneNumber;
    await this.userRepository.update(id, allowedUpdates);
    return this.findOne(id);
  }

  /** Deactivate and Activate a user */
  async setActiveStatus(id: string, isActive: boolean): Promise<User> {
    await this.userRepository.update(id, { isActive });
    return this.findOne(id);
  }

  /** Delete a user */
  async remove(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }
}
