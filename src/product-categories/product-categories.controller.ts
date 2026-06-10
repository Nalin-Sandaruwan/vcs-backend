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
import { ProductCategoriesService } from './product-categories.service';
import { CreateProductCategoryDto } from './dto/create-product-category.dto';
import { CreateProductMainCategoryDto } from './dto/create-product-main-category.dto';
import { CreateProductSubCategoryDto } from './dto/create-product-sub-category.dto';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto';
import { ProductCategoryResponseDto } from './dto/product-category-response.dto';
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

@ApiTags('product-categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AUTH_ROLE.COMPANY_ADMIN)
@Controller('product-categories')
export class ProductCategoriesController {
  constructor(
    private readonly productCategoriesService: ProductCategoriesService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a product category (main or sub via categoryType)' })
  @ApiCreatedResponse({
    description: 'Created product category',
    type: ProductCategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  create(
    @GetUser('uid') creatorUid: string,
    @Body() createDto: CreateProductCategoryDto,
  ) {
    return this.productCategoriesService.create(createDto, creatorUid);
  }

  @Post('main-categories')
  @ApiOperation({ summary: 'Create a main product category' })
  @ApiCreatedResponse({
    description: 'Created main product category',
    type: ProductCategoryResponseDto,
  })
  createMain(
    @GetUser('uid') creatorUid: string,
    @Body() createDto: CreateProductMainCategoryDto,
  ) {
    return this.productCategoriesService.createMain(createDto, creatorUid);
  }

  @Get()
  @ApiOperation({ summary: 'List all product categories (main + sub)' })
  @ApiOkResponse({
    description: 'Flat list of product categories',
    type: [ProductCategoryResponseDto],
  })
  findAll() {
    return this.productCategoriesService.findAll();
  }

  @Get('mains')
  @ApiOperation({
    summary: 'List main product categories with nested sub categories',
  })
  @ApiOkResponse({
    description: 'List of main product categories',
    type: [ProductCategoryResponseDto],
  })
  findMainCategories() {
    return this.productCategoriesService.findMainCategories();
  }

  @Get('main-categories')
  @ApiOperation({
    summary: 'List main product categories with nested sub categories',
  })
  @ApiOkResponse({
    description: 'List of main product categories',
    type: [ProductCategoryResponseDto],
  })
  findMainCategoriesAlias() {
    return this.productCategoriesService.findMainCategories();
  }

  @Get(':mainId/sub-categories')
  @ApiOperation({ summary: 'List sub categories under a main product category' })
  @ApiOkResponse({
    description: 'List of sub product categories',
    type: [ProductCategoryResponseDto],
  })
  findSubCategories(@Param('mainId') mainId: string) {
    return this.productCategoriesService.findSubCategoriesByMainId(mainId);
  }

  @Post(':mainId/sub-categories')
  @ApiOperation({ summary: 'Create a sub product category under a main category' })
  @ApiCreatedResponse({
    description: 'Created sub product category',
    type: ProductCategoryResponseDto,
  })
  createSubCategory(
    @GetUser('uid') creatorUid: string,
    @Param('mainId') mainId: string,
    @Body() createSubDto: CreateProductSubCategoryDto,
  ) {
    return this.productCategoriesService.createSubCategory(
      mainId,
      createSubDto,
      creatorUid,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product category by id (MPC or SPC)' })
  @ApiOkResponse({
    description: 'Product category found',
    type: ProductCategoryResponseDto,
  })
  findOne(@Param('id') id: string) {
    return this.productCategoriesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a product category (main or sub)' })
  @ApiOkResponse({
    description: 'Updated product category',
    type: ProductCategoryResponseDto,
  })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateProductCategoryDto,
  ) {
    return this.productCategoriesService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product category (main or sub)' })
  @ApiNoContentResponse({ description: 'Product category deleted' })
  remove(@Param('id') id: string) {
    return this.productCategoriesService.remove(id);
  }
}
