import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CompanyAdminService } from './company_admin.service';
import { CreateCompanyAdminDto } from './dto/create-company_admin.dto';
import { UpdateCompanyAdminDto } from './dto/update-company_admin.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CompanyAdmin } from './entities/company_admin.entity';

@ApiTags('company-admin')
@ApiBearerAuth()
@Controller('company-admin')
export class CompanyAdminController {
  constructor(private readonly companyAdminService: CompanyAdminService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new company admin' })
  @ApiResponse({ status: 201, description: 'Company admin created', type: CompanyAdmin })
  create(@Body() createCompanyAdminDto: CreateCompanyAdminDto) {
    return this.companyAdminService.create(createCompanyAdminDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all company admins' })
  @ApiResponse({ status: 200, description: 'List of company admins', type: CompanyAdmin, isArray: true })
  findAll() {
    return this.companyAdminService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a company admin by id' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({ status: 200, description: 'The found company admin', type: CompanyAdmin })
  findOne(@Param('id') id: string) {
    return this.companyAdminService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a company admin' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({ status: 200, description: 'Updated company admin', type: CompanyAdmin })
  update(@Param('id') id: string, @Body() updateCompanyAdminDto: UpdateCompanyAdminDto) {
    return this.companyAdminService.update(id, updateCompanyAdminDto);
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Toggle a company admin active status' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({ status: 200, description: 'Company admin status updated', type: CompanyAdmin })
  activate(@Param('id') id: string) {
    return this.companyAdminService.toggleActiveStatus(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a company admin' })
  @ApiParam({ name: 'id', description: 'CompanyAdmin id' })
  @ApiResponse({ status: 204, description: 'Company admin deleted' })
  remove(@Param('id') id: string) {
    return this.companyAdminService.remove(id);
  }
}
