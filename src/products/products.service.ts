import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { Product } from './entities/product.entity';
import { EMPTY_PRODUCT_ATTRIBUTES } from './entities/product-attributes.types';
import {
  formatProductNumber,
  isProductNumber,
  maxProductNumberSequence,
} from './utils/product-number.util';
import {
  mergeProductAttributes,
  toProductResponse,
} from './utils/product.mapper';
import { ProductRelationsValidator } from './utils/product-relations.validator';

/**
 * Business logic for company-admin product catalog.
 *
 * Each row in `products` stores:
 * - `product_number` — sequential code (PRD0001, PRD0002, …)
 * - Name, description, active flag
 * - Optional FK links to product categories (MPC / SPC) and marketplace categories (MC / MSC)
 * - `attributes` JSON — colours, sizes (singleSizes + sizeRanges), materials, fits
 *
 * Size ranges may only reference values already listed in `singleSizes`.
 * When provided, sub categories are validated to belong to their main category.
 *
 * All public methods return `ProductResponseDto` for a consistent API shape.
 */
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly relationsValidator: ProductRelationsValidator,
  ) {}

  /**
   * Creates a product with the next PRD number and optional category FKs / attributes.
   * Links `createdBy` to the authenticated company admin and their company when set.
   */
  async create(
    createDto: CreateProductDto,
    creatorUid: string,
  ): Promise<ProductResponseDto> {
    const creator = await this.relationsValidator.assertCompanyAdmin(creatorUid);
    const { main: productMainCategory, sub: productSubCategory } =
      await this.relationsValidator.resolveProductCategories(createDto);
    const { main: marketplaceMainCategory, sub: marketplaceSubCategory } =
      await this.relationsValidator.resolveMarketplaceCategories(createDto);

    const productNumber = await this.generateNextProductNumber();
    const product = this.productRepository.create({
      productNumber,
      name: createDto.name,
      description: createDto.description ?? null,
      productMainCategory,
      productSubCategory,
      marketplaceMainCategory,
      marketplaceSubCategory,
      attributes: mergeProductAttributes(
        EMPTY_PRODUCT_ATTRIBUTES,
        createDto.attributes,
      ),
      createdBy: creator,
      company: creator.company ?? null,
      isActive: true,
    });

    const saved = await this.productRepository.save(product);
    return this.findOne(saved.productNumber);
  }

  /** Returns all products ordered by product number, with category relations loaded. */
  async findAll(): Promise<ProductResponseDto[]> {
    const products = await this.productRepository.find({
      relations: {
        productMainCategory: true,
        productSubCategory: true,
        marketplaceMainCategory: true,
        marketplaceSubCategory: true,
      },
      order: { productNumber: 'ASC' },
    });

    return products.map((product) => toProductResponse(product));
  }

  /** Fetches one product by PRD number (e.g. PRD0001). */
  async findOne(productNumber: string): Promise<ProductResponseDto> {
    const product = await this.findProductOrThrow(productNumber);
    return toProductResponse(product);
  }

  /**
   * Partial update — only fields present in the DTO are changed.
   * Category ids are optional; pass `null` to clear a category link.
   * Attribute patches are merged; size ranges must stay within singleSizes.
   */
  async update(
    productNumber: string,
    updateDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const product = await this.findProductOrThrow(productNumber);

    if (updateDto.name !== undefined) {
      product.name = updateDto.name;
    }
    if (updateDto.description !== undefined) {
      product.description = updateDto.description ?? null;
    }

    if (
      updateDto.productMainCategoryId !== undefined ||
      updateDto.productSubCategoryId !== undefined
    ) {
      const { main, sub } =
        await this.relationsValidator.resolveProductCategories({
          productMainCategoryId:
            updateDto.productMainCategoryId !== undefined
              ? updateDto.productMainCategoryId
              : product.productMainCategory?.id ?? null,
          productSubCategoryId:
            updateDto.productSubCategoryId !== undefined
              ? updateDto.productSubCategoryId
              : product.productSubCategory?.id ?? null,
        });
      product.productMainCategory = main;
      product.productSubCategory = sub;
    }

    if (
      updateDto.marketplaceMainCategoryId !== undefined ||
      updateDto.marketplaceSubCategoryId !== undefined
    ) {
      const { main, sub } =
        await this.relationsValidator.resolveMarketplaceCategories({
          marketplaceMainCategoryId:
            updateDto.marketplaceMainCategoryId !== undefined
              ? updateDto.marketplaceMainCategoryId
              : product.marketplaceMainCategory?.id ?? null,
          marketplaceSubCategoryId:
            updateDto.marketplaceSubCategoryId !== undefined
              ? updateDto.marketplaceSubCategoryId
              : product.marketplaceSubCategory?.id ?? null,
        });
      product.marketplaceMainCategory = main;
      product.marketplaceSubCategory = sub;
    }

    if (updateDto.attributes !== undefined) {
      product.attributes = mergeProductAttributes(
        product.attributes,
        updateDto.attributes,
      );
    }

    if (updateDto.isActive !== undefined) {
      product.isActive = updateDto.isActive;
    }

    await this.productRepository.save(product);
    return this.findOne(productNumber);
  }

  /** Permanently deletes a product by product number. */
  async remove(productNumber: string): Promise<void> {
    const product = await this.findProductOrThrow(productNumber);
    await this.productRepository.remove(product);
  }

  /**
   * Loads a product entity with all category relations, or throws.
   * Validates PRD prefix format before querying.
   */
  private async findProductOrThrow(productNumber: string): Promise<Product> {
    if (!isProductNumber(productNumber)) {
      throw new BadRequestException(
        `Invalid product number "${productNumber}". Expected format PRD0001.`,
      );
    }

    const product = await this.productRepository.findOne({
      where: { productNumber: productNumber.toUpperCase() },
      relations: {
        productMainCategory: true,
        productSubCategory: true,
        marketplaceMainCategory: true,
        marketplaceSubCategory: true,
      },
    });

    if (!product) {
      throw new NotFoundException(`Product "${productNumber}" not found`);
    }

    return product;
  }

  /** Scans existing PRD numbers and returns the next formatted id (e.g. PRD0003). */
  private async generateNextProductNumber(): Promise<string> {
    const rows = await this.productRepository.find({
      select: { productNumber: true },
    });
    const nextSequence =
      maxProductNumberSequence(rows.map((row) => row.productNumber)) + 1;
    return formatProductNumber(nextSequence);
  }
}
