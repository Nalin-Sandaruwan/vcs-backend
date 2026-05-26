import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from './entities/user.entity';
import { User } from './entities/user.entity';

@ApiTags('user')
@ApiBearerAuth()
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('vcs-admin')
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Create a new user VCS_ADMIN' })
  @ApiResponse({ status: 201, description: 'VCS admin created', type: User })
  create(@Body() createUserDto: CreateUserDto) {
    // Force created user's role to VCS_ADMIN regardless of incoming payload
    const dto = { ...createUserDto, role: UserRole.VCS_ADMIN } as CreateUserDto;
    return this.userService.create(dto);
  }

  // @Post('company-admin')
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles(UserRole.VCS_ADMIN)
  // @ApiOperation({ summary: 'Create a new user COMPANY_ADMIN' })
  // @ApiResponse({
  //   status: 201,
  //   description: 'Company admin created',
  //   type: User,
  // })
  // createCompanyAdmin(@Body() createUserDto: CreateUserDto) {
  //   // Force created user's role to COMPANY_ADMIN regardless of incoming payload
  //   const dto = { ...createUserDto, role: UserRole.VCS_ADMIN } as CreateUserDto;
  //   return this.userService.create(dto);
  // }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({
    status: 200,
    description: 'List of users',
    type: User,
    isArray: true,
  })
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Get a user by UUID' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'The found user', type: User })
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Update a user' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'Updated user', type: User })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Patch(':id/activate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Activate or Deactivate a user' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'User status updated', type: User })
  activate(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    if (updateUserDto?.isActive === undefined) {
      throw new BadRequestException('Request body must include isActive');
    }
    return this.userService.setActiveStatus(id, updateUserDto.isActive);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Delete a user' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  @ApiResponse({ status: 204, description: 'User deleted' })
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
