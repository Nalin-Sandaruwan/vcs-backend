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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Company } from './entities/company.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../vcs_admin/entities/vcs-admin.entity';

@ApiTags('company')
@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a new company' })
  @ApiCreatedResponse({
    description: 'Company successfully created',
    type: Company,
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiConflictResponse({ description: 'Company code or email already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized access' })
  async create(
    @Req() req: Request & { user: { uid: string } },
    @Body() createCompanyDto: CreateCompanyDto,
  ): Promise<Company> {
    const creatorUid = req.user.uid;
    return await this.companyService.create(createCompanyDto, creatorUid);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all companies' })
  @ApiOkResponse({ description: 'List of all companies', type: [Company] })
  async findAll(): Promise<Company[]> {
    return await this.companyService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single company by ID' })
  @ApiOkResponse({ description: 'Company details found', type: Company })
  @ApiNotFoundResponse({ description: 'Company not found' })
  async findOne(@Param('id') id: string): Promise<Company> {
    return await this.companyService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update an existing company by ID' })
  @ApiOkResponse({ description: 'Company successfully updated', type: Company })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'Company not found' })
  @ApiConflictResponse({ description: 'Company code or email conflict' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized access' })
  async update(
    @Req() req: Request & { user: { uid: string } },
    @Param('id') id: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    return await this.companyService.update(
      id,
      updateCompanyDto,
      req.user.uid,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a company by ID' })
  @ApiNoContentResponse({ description: 'Company successfully deleted' })
  @ApiNotFoundResponse({ description: 'Company not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized access' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.companyService.remove(id);
  }
}
