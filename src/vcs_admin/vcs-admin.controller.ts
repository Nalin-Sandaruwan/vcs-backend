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
import { VcsAdminService } from './vcs-admin.service';
import { VcsAdminAuthService } from './auth/vcs-admin-auth.service';
import { CreateVcsAdminDto } from './dto/create-vcs-admin.dto';
import { UpdateVcsAdminDto } from './dto/update-vcs-admin.dto';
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
import { UserRole, VcsAdmin } from './entities/vcs-admin.entity';

@ApiTags('vcs-admin')
@ApiBearerAuth()
@Controller('user')
export class VcsAdminController {
  constructor(
    private readonly vcsAdminService: VcsAdminService,
    private readonly vcsAdminAuthService: VcsAdminAuthService,
  ) {}

  @Post('vcs-admin')
  @ApiOperation({ summary: 'Create a new VCS admin' })
  @ApiResponse({ status: 201, description: 'VCS admin created', type: VcsAdmin })
  async create(@Body() createVcsAdminDto: CreateVcsAdminDto) {
    const dto = {
      ...createVcsAdminDto,
      role: UserRole.VCS_ADMIN,
      emailVerification: createVcsAdminDto.emailVerification ?? false,
    } as CreateVcsAdminDto;
    const admin = await this.vcsAdminService.create(dto);
    if (!admin.emailVerification) {
      await this.vcsAdminAuthService.sendVerificationEmail(admin.email);
    }
    return admin;
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Get all VCS admins' })
  @ApiResponse({
    status: 200,
    description: 'List of VCS admins',
    type: VcsAdmin,
    isArray: true,
  })
  findAll() {
    return this.vcsAdminService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Get a VCS admin by UUID' })
  @ApiParam({ name: 'id', description: 'VCS admin UUID' })
  @ApiResponse({ status: 200, description: 'The found VCS admin', type: VcsAdmin })
  findOne(@Param('id') id: string) {
    return this.vcsAdminService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Update a VCS admin' })
  @ApiParam({ name: 'id', description: 'VCS admin UUID' })
  @ApiResponse({ status: 200, description: 'Updated VCS admin', type: VcsAdmin })
  update(@Param('id') id: string, @Body() updateVcsAdminDto: UpdateVcsAdminDto) {
    return this.vcsAdminService.update(id, updateVcsAdminDto);
  }

  @Patch(':id/activate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Activate or deactivate a VCS admin' })
  @ApiParam({ name: 'id', description: 'VCS admin UUID' })
  @ApiResponse({
    status: 200,
    description: 'VCS admin status updated',
    type: VcsAdmin,
  })
  activate(@Param('id') id: string, @Body() updateVcsAdminDto: UpdateVcsAdminDto) {
    if (updateVcsAdminDto?.isActive === undefined) {
      throw new BadRequestException('Request body must include isActive');
    }
    return this.vcsAdminService.setActiveStatus(id, updateVcsAdminDto.isActive);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiOperation({ summary: 'Delete a VCS admin' })
  @ApiParam({ name: 'id', description: 'VCS admin UUID' })
  @ApiResponse({ status: 204, description: 'VCS admin deleted' })
  remove(@Param('id') id: string) {
    return this.vcsAdminService.remove(id);
  }
}
