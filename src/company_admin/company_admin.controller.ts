import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { CompanyAdminService } from './company_admin.service';
import { CreateCompanyAdminDto } from './dto/create-company_admin.dto';
import { UpdateCompanyAdminDto } from './dto/update-company_admin.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CompanyAdmin } from './entities/company_admin.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../vcs_admin/entities/vcs-admin.entity';

@ApiTags('company-admin')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.VCS_ADMIN)
@Controller('company-admin')
export class CompanyAdminController {
  constructor(private readonly companyAdminService: CompanyAdminService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new company admin' })
  @ApiResponse({
    status: 201,
    description: 'Company admin created',
    type: CompanyAdmin,
  })
  create(
    @Req() req: Request & { user: { uid: string } },
    @Body() createCompanyAdminDto: CreateCompanyAdminDto,
  ) {
    return this.companyAdminService.create(
      createCompanyAdminDto,
      req.user.uid,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all company admins' })
  @ApiResponse({
    status: 200,
    description: 'List of company admins',
    type: CompanyAdmin,
    isArray: true,
  })
  findAll() {
    return this.companyAdminService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a company admin by id' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({
    status: 200,
    description: 'The found company admin',
    type: CompanyAdmin,
  })
  findOne(@Param('id') id: string) {
    return this.companyAdminService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a company admin' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({
    status: 200,
    description: 'Updated company admin',
    type: CompanyAdmin,
  })
  update(
    @Req() req: Request & { user: { uid: string } },
    @Param('id') id: string,
    @Body() updateCompanyAdminDto: UpdateCompanyAdminDto,
  ) {
    return this.companyAdminService.update(
      id,
      updateCompanyAdminDto,
      req.user.uid,
    );
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Set or toggle company admin active status' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({
    status: 200,
    description: 'Company admin status updated',
    type: CompanyAdmin,
  })
  activate(
    @Req() req: Request & { user: { uid: string } },
    @Param('id') id: string,
    @Body() body: { isActive?: boolean },
  ) {
    if (body?.isActive !== undefined) {
      return this.companyAdminService.setActiveStatus(
        id,
        body.isActive,
        req.user.uid,
      );
    }
    return this.companyAdminService.toggleActiveStatus(id, req.user.uid);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a company admin' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({ status: 204, description: 'Company admin deleted' })
  remove(@Param('id') id: string) {
    return this.companyAdminService.remove(id);
  }
}
