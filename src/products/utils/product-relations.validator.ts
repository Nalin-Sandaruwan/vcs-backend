import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyAdmin } from '../../company_admin/entities/company_admin.entity';
import { ProductMainCategory } from '../../product-categories/entities/product-main-category.entity';
import { ProductSubCategory } from '../../product-categories/entities/product-sub-category.entity';
import { MarketplaceMainCategory } from '../../marketplace-categories/entities/marketplace-main-category.entity';
import { MarketplaceSubCategory } from '../../marketplace-categories/entities/marketplace-sub-category.entity';

/**
 * Validates product FK relations before create/update.
 * Ensures categories exist and sub categories belong to their main category.
 */
@Injectable()
export class ProductRelationsValidator {
  constructor(
    @InjectRepository(CompanyAdmin)
    private readonly companyAdminRepository: Repository<CompanyAdmin>,
    @InjectRepository(ProductMainCategory)
    private readonly productMainRepository: Repository<ProductMainCategory>,
    @InjectRepository(ProductSubCategory)
    private readonly productSubRepository: Repository<ProductSubCategory>,
    @InjectRepository(MarketplaceMainCategory)
    private readonly marketplaceMainRepository: Repository<MarketplaceMainCategory>,
    @InjectRepository(MarketplaceSubCategory)
    private readonly marketplaceSubRepository: Repository<MarketplaceSubCategory>,
  ) {}

  /** Resolves the company admin creator and loads their company for FK assignment. */
  async assertCompanyAdmin(uid: string): Promise<CompanyAdmin> {
    const admin = await this.companyAdminRepository.findOne({
      where: { id: uid },
      relations: { company: true },
    });
    if (!admin) {
      throw new NotFoundException(`Company admin "${uid}" not found`);
    }
    return admin;
  }

  /** Loads a product main category by MPC id or throws NotFoundException. */
  async assertProductMainCategory(id: string): Promise<ProductMainCategory> {
    const main = await this.productMainRepository.findOne({ where: { id } });
    if (!main) {
      throw new NotFoundException(`Product main category "${id}" not found`);
    }
    return main;
  }

  /**
   * Loads a product sub category and ensures it belongs to the given main category.
   * Used before create/update to prevent mismatched MPC / SPC pairs.
   */
  async assertProductSubCategory(
    id: string,
    mainCategoryId: string,
  ): Promise<ProductSubCategory> {
    const sub = await this.productSubRepository.findOne({
      where: { id },
      relations: { mainCategory: true },
    });
    if (!sub) {
      throw new NotFoundException(`Product sub category "${id}" not found`);
    }
    if (sub.mainCategory.id !== mainCategoryId) {
      throw new BadRequestException(
        `Product sub category "${id}" does not belong to main category "${mainCategoryId}"`,
      );
    }
    return sub;
  }

  /** Loads a marketplace main category by MC id or throws NotFoundException. */
  async assertMarketplaceMainCategory(
    id: string,
  ): Promise<MarketplaceMainCategory> {
    const main = await this.marketplaceMainRepository.findOne({ where: { id } });
    if (!main) {
      throw new NotFoundException(
        `Marketplace main category "${id}" not found`,
      );
    }
    return main;
  }

  /**
   * Loads a marketplace sub category and ensures it belongs to the given main category.
   * Used before create/update to prevent mismatched MC / MSC pairs.
   */
  async assertMarketplaceSubCategory(
    id: string,
    mainCategoryId: string,
  ): Promise<MarketplaceSubCategory> {
    const sub = await this.marketplaceSubRepository.findOne({
      where: { id },
      relations: { mainCategory: true },
    });
    if (!sub) {
      throw new NotFoundException(
        `Marketplace sub category "${id}" not found`,
      );
    }
    if (sub.mainCategory.id !== mainCategoryId) {
      throw new BadRequestException(
        `Marketplace sub category "${id}" does not belong to main category "${mainCategoryId}"`,
      );
    }
    return sub;
  }

  /**
   * Resolves optional product category FKs.
   * - Both omitted → null / null
   * - Main only → main + null sub
   * - Sub only → parent main inferred from sub
   * - Both → validated pair
   */
  async resolveProductCategories(ids: {
    productMainCategoryId?: string | null;
    productSubCategoryId?: string | null;
  }): Promise<{
    main: ProductMainCategory | null;
    sub: ProductSubCategory | null;
  }> {
    const mainId = this.normalizeCategoryId(ids.productMainCategoryId);
    const subId = this.normalizeCategoryId(ids.productSubCategoryId);

    if (!mainId && !subId) {
      return { main: null, sub: null };
    }

    if (subId) {
      if (mainId) {
        const main = await this.assertProductMainCategory(mainId);
        const sub = await this.assertProductSubCategory(subId, main.id);
        return { main, sub };
      }

      const sub = await this.productSubRepository.findOne({
        where: { id: subId },
        relations: { mainCategory: true },
      });
      if (!sub) {
        throw new NotFoundException(`Product sub category "${subId}" not found`);
      }
      return { main: sub.mainCategory, sub };
    }

    const main = await this.assertProductMainCategory(mainId!);
    return { main, sub: null };
  }

  /**
   * Resolves optional marketplace category FKs (same rules as product categories).
   */
  async resolveMarketplaceCategories(ids: {
    marketplaceMainCategoryId?: string | null;
    marketplaceSubCategoryId?: string | null;
  }): Promise<{
    main: MarketplaceMainCategory | null;
    sub: MarketplaceSubCategory | null;
  }> {
    const mainId = this.normalizeCategoryId(ids.marketplaceMainCategoryId);
    const subId = this.normalizeCategoryId(ids.marketplaceSubCategoryId);

    if (!mainId && !subId) {
      return { main: null, sub: null };
    }

    if (subId) {
      if (mainId) {
        const main = await this.assertMarketplaceMainCategory(mainId);
        const sub = await this.assertMarketplaceSubCategory(subId, main.id);
        return { main, sub };
      }

      const sub = await this.marketplaceSubRepository.findOne({
        where: { id: subId },
        relations: { mainCategory: true },
      });
      if (!sub) {
        throw new NotFoundException(
          `Marketplace sub category "${subId}" not found`,
        );
      }
      return { main: sub.mainCategory, sub };
    }

    const main = await this.assertMarketplaceMainCategory(mainId!);
    return { main, sub: null };
  }

  private normalizeCategoryId(id?: string | null): string | null {
    if (id == null) return null;
    const trimmed = id.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
