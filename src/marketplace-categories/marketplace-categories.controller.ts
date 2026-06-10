import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { MarketplaceCategoriesService } from './marketplace-categories.service';
import { CreateMarketplaceCategoryDto } from './dto/create-marketplace-category.dto';
import { CreateMarketplaceMainCategoryDto } from './dto/create-marketplace-main-category.dto';
import { CreateMarketplaceSubCategoryDto } from './dto/create-marketplace-sub-category.dto';
import { UpdateMarketplaceCategoryDto } from './dto/update-marketplace-category.dto';
import { MarketplaceCategoryResponseDto } from './dto/marketplace-category-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { AUTH_ROLE } from '../auth/constants/auth-role';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';

@ApiTags('marketplace-categories')
@Controller('marketplace-categories')
export class MarketplaceCategoriesController {
  constructor(
    private readonly marketplaceCategoriesService: MarketplaceCategoriesService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a main marketplace category' })
  @ApiCreatedResponse({
    description: 'Created marketplace category',
    type: MarketplaceCategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  create(
    @GetUser('uid') creatorUid: string,
    @Body() createMarketplaceCategoryDto: CreateMarketplaceCategoryDto,
  ) {
    return this.marketplaceCategoriesService.create(
      createMarketplaceCategoryDto,
      creatorUid,
    );
  }

  @Post('main-categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a main marketplace category' })
  @ApiCreatedResponse({
    description: 'Created main category',
    type: MarketplaceCategoryResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  createMain(
    @GetUser('uid') creatorUid: string,
    @Body() createDto: CreateMarketplaceMainCategoryDto,
  ) {
    return this.marketplaceCategoriesService.createMain(createDto, creatorUid);
  }

  @Get()
  @ApiOperation({ summary: 'List all marketplace categories (main + sub)' })
  @ApiOkResponse({
    description: 'Flat list of marketplace categories',
    type: [MarketplaceCategoryResponseDto],
  })
  findAll() {
    return this.marketplaceCategoriesService.findAll();
  }

  @Get('mains')
  @ApiOperation({
    summary: 'List main marketplace categories with nested sub categories',
  })
  @ApiOkResponse({
    description: 'List of main categories',
    type: [MarketplaceCategoryResponseDto],
  })
  findMainCategories() {
    return this.marketplaceCategoriesService.findMainCategories();
  }

  @Get('main-categories')
  @ApiOperation({
    summary: 'List main marketplace categories with nested sub categories',
  })
  @ApiOkResponse({
    description: 'List of main categories',
    type: [MarketplaceCategoryResponseDto],
  })
  findMainCategoriesAlias() {
    return this.marketplaceCategoriesService.findMainCategories();
  }

  @Get(':mainId/sub-categories')
  @ApiOperation({ summary: 'List sub categories under a main category' })
  @ApiOkResponse({
    description: 'List of sub categories',
    type: [MarketplaceCategoryResponseDto],
  })
  findSubCategories(@Param('mainId') mainId: string) {
    return this.marketplaceCategoriesService.findSubCategoriesByMainId(mainId);
  }

  @Post(':mainId/sub-categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a sub category under a main category' })
  @ApiCreatedResponse({
    description: 'Created sub category',
    type: MarketplaceCategoryResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  createSubCategory(
    @GetUser('uid') creatorUid: string,
    @Param('mainId') mainId: string,
    @Body() createSubDto: CreateMarketplaceSubCategoryDto,
  ) {
    return this.marketplaceCategoriesService.createSubCategory(
      mainId,
      createSubDto,
      creatorUid,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a marketplace category by id (MC or MSC)' })
  @ApiOkResponse({
    description: 'Marketplace category found',
    type: MarketplaceCategoryResponseDto,
  })
  findOne(@Param('id') id: string) {
    return this.marketplaceCategoriesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update a marketplace category (main or sub)' })
  @ApiOkResponse({
    description: 'Updated marketplace category',
    type: MarketplaceCategoryResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  update(
    @Param('id') id: string,
    @Body() updateMarketplaceCategoryDto: UpdateMarketplaceCategoryDto,
  ) {
    return this.marketplaceCategoriesService.update(
      id,
      updateMarketplaceCategoryDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AUTH_ROLE.COMPANY_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete a marketplace category (main or sub)' })
  @ApiNoContentResponse({ description: 'Marketplace category deleted' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  remove(@Param('id') id: string) {
    return this.marketplaceCategoriesService.remove(id);
  }
}
