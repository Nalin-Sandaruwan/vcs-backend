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
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import {
  ProductAttributesDto,
  ProductColourAttributeDto,
  ProductFitAttributeDto,
  ProductMaterialAttributeDto,
  ProductSingleSizeItemDto,
  ProductSizeRangeItemDto,
  ProductSizesAttributeDto,
} from './dto/product-attributes.dto';
import {
  CREATE_PRODUCT_SWAGGER_EXAMPLES,
  UPDATE_PRODUCT_SWAGGER_EXAMPLES,
} from './dto/product-swagger.examples';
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
  ApiNotFoundResponse,
  ApiParam,
  ApiBody,
  ApiExtraModels,
  getSchemaPath,
} from '@nestjs/swagger';

const PRODUCT_NUMBER_PARAM = {
  name: 'productNumber',
  description: 'Product number (PRD0001 format)',
  example: 'PRD0001',
};

@ApiTags('products')
@ApiBearerAuth('JWT-auth')
@ApiExtraModels(
  CreateProductDto,
  UpdateProductDto,
  ProductAttributesDto,
  ProductSizesAttributeDto,
  ProductColourAttributeDto,
  ProductSingleSizeItemDto,
  ProductSizeRangeItemDto,
  ProductMaterialAttributeDto,
  ProductFitAttributeDto,
)
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AUTH_ROLE.COMPANY_ADMIN)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a product',
    description:
      'Creates a product with auto-generated PRD number. Category ids (MPC/SPC/MC/MSC) and attributes are optional. ' +
      'Use the **Examples** dropdown in the request body to switch between minimal, partial, and full payloads. ' +
      'Size ranges must only reference values listed in attributes.sizes.singleSizes.',
  })
  @ApiBody({
    description: 'Create product request body',
    required: true,
    schema: { $ref: getSchemaPath(CreateProductDto) },
    examples: CREATE_PRODUCT_SWAGGER_EXAMPLES,
  })
  @ApiCreatedResponse({
    description: 'Created product',
    type: ProductResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid input, category mismatch, or invalid size range',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  create(
    @GetUser('uid') creatorUid: string,
    @Body() createProductDto: CreateProductDto,
  ) {
    return this.productsService.create(createProductDto, creatorUid);
  }

  @Get()
  @ApiOperation({
    summary: 'List all products',
    description:
      'Returns every product for the company admin catalog, ordered by product number.',
  })
  @ApiOkResponse({
    description: 'List of products',
    type: [ProductResponseDto],
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  findAll() {
    return this.productsService.findAll();
  }

  @Get(':productNumber')
  @ApiOperation({ summary: 'Get a product by product number' })
  @ApiParam(PRODUCT_NUMBER_PARAM)
  @ApiOkResponse({
    description: 'Product found',
    type: ProductResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Product not found' })
  @ApiBadRequestResponse({ description: 'Invalid PRD product number format' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  findOne(@Param('productNumber') productNumber: string) {
    return this.productsService.findOne(productNumber);
  }

  @Patch(':productNumber')
  @ApiOperation({
    summary: 'Update a product',
    description:
      'Partial update. Omit fields to leave them unchanged. Pass `null` on category ids to clear links. ' +
      'Attribute objects are merged; size ranges must stay within singleSizes.',
  })
  @ApiParam(PRODUCT_NUMBER_PARAM)
  @ApiBody({
    description: 'Partial product update',
    required: true,
    schema: { $ref: getSchemaPath(UpdateProductDto) },
    examples: UPDATE_PRODUCT_SWAGGER_EXAMPLES,
  })
  @ApiOkResponse({
    description: 'Updated product',
    type: ProductResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Product not found' })
  @ApiBadRequestResponse({
    description: 'Invalid input, category mismatch, or invalid size range',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  update(
    @Param('productNumber') productNumber: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(productNumber, updateProductDto);
  }

  @Delete(':productNumber')
  @ApiOperation({ summary: 'Delete a product' })
  @ApiParam(PRODUCT_NUMBER_PARAM)
  @ApiNoContentResponse({ description: 'Product deleted' })
  @ApiNotFoundResponse({ description: 'Product not found' })
  @ApiBadRequestResponse({ description: 'Invalid PRD product number format' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Company admin role required' })
  remove(@Param('productNumber') productNumber: string) {
    return this.productsService.remove(productNumber);
  }
}
