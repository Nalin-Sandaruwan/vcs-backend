import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMarketplaceCategoryDto } from './dto/create-marketplace-category.dto';
import { CreateMarketplaceMainCategoryDto } from './dto/create-marketplace-main-category.dto';
import { CreateMarketplaceSubCategoryDto } from './dto/create-marketplace-sub-category.dto';
import { MarketplaceCategoryResponseDto } from './dto/marketplace-category-response.dto';
import { UpdateMarketplaceMainCategoryDto } from './dto/update-marketplace-main-category.dto';
import { UpdateMarketplaceSubCategoryDto } from './dto/update-marketplace-sub-category.dto';
import { UpdateMarketplaceCategoryDto } from './dto/update-marketplace-category.dto';
import { MarketplaceMainCategory } from './entities/marketplace-main-category.entity';
import { MarketplaceSubCategory } from './entities/marketplace-sub-category.entity';
import { CompanyAdmin } from '../company_admin/entities/company_admin.entity';
import {
  formatMarketplaceMainCategoryId,
  isMarketplaceMainCategoryId,
  maxMarketplaceMainCategorySequence,
} from './utils/marketplace-main-category-id.util';
import {
  formatMarketplaceSubCategoryId,
  isMarketplaceSubCategoryId,
  maxMarketplaceSubCategorySequence,
} from './utils/marketplace-sub-category-id.util';
import {
  toMainCategoryResponse,
  toSubCategoryResponse,
} from './utils/marketplace-category.mapper';

/**
 * Business logic for marketplace category hierarchy.
 *
 * Data is split across two tables:
 * - `marketplace_main_categories` — top-level categories (IDs: MC001, MC002, …)
 * - `marketplace_sub_categories` — children under a main (IDs: MSC001, MSC002, …)
 *
 * Public methods return a unified `MarketplaceCategoryResponseDto` so the frontend
 * can treat mains and subs with one shape. ID prefix (MC vs MSC) routes each
 * request to the correct repository.
 */
@Injectable()
export class MarketplaceCategoriesService {
  constructor(
    @InjectRepository(MarketplaceMainCategory)
    private readonly mainRepository: Repository<MarketplaceMainCategory>,
    @InjectRepository(MarketplaceSubCategory)
    private readonly subRepository: Repository<MarketplaceSubCategory>,
  ) {}

  /**
   * Legacy unified create — dispatches by `categoryType` in the DTO.
   * Main: POST /marketplace-categories. Sub: requires `parentId` (main category id).
   */
  async create(
    createDto: CreateMarketplaceCategoryDto,
    creatorUid?: string,
  ): Promise<MarketplaceCategoryResponseDto> {
    if (createDto.categoryType === 'sub') {
      if (!createDto.parentId) {
        throw new BadRequestException('Sub categories require a parentId');
      }
      return this.createSubCategory(
        createDto.parentId,
        {
          categoryName: createDto.categoryName,
          categoryDescription: createDto.categoryDescription,
          createdByUid: createDto.createdByUid,
        },
        creatorUid,
      );
    }

    return this.createMain(
      {
        categoryName: createDto.categoryName,
        categoryDescription: createDto.categoryDescription,
        createdByUid: createDto.createdByUid,
      },
      creatorUid,
    );
  }

  /** Creates a main category with the next sequential ID (MC###) and links the company admin creator. */
  async createMain(
    createDto: CreateMarketplaceMainCategoryDto,
    creatorUid?: string,
  ): Promise<MarketplaceCategoryResponseDto> {
    const uid = creatorUid ?? createDto.createdByUid;
    if (!uid) {
      throw new BadRequestException('Creator user id is required');
    }

    const id = await this.generateNextMainId();
    const main = this.mainRepository.create({
      id,
      categoryName: createDto.categoryName,
      categoryDescription: createDto.categoryDescription ?? null,
      createdBy: { id: uid } as CompanyAdmin,
    });

    const saved = await this.mainRepository.save(main);
    return this.findMainOne(saved.id);
  }

  /**
   * Creates a sub category (MSC###) under an existing main.
   * Validates that `mainId` exists before insert.
   */
  async createSubCategory(
    mainId: string,
    createDto: CreateMarketplaceSubCategoryDto,
    creatorUid?: string,
  ): Promise<MarketplaceCategoryResponseDto> {
    const uid = creatorUid ?? createDto.createdByUid;
    if (!uid) {
      throw new BadRequestException('Creator user id is required');
    }

    const mainCategory = await this.assertMainCategory(mainId);
    const id = await this.generateNextSubId();

    const sub = this.subRepository.create({
      id,
      categoryName: createDto.categoryName,
      categoryDescription: createDto.categoryDescription ?? null,
      mainCategory,
      createdBy: { id: uid } as CompanyAdmin,
    });

    const saved = await this.subRepository.save(sub);
    return this.findSubOne(saved.id);
  }

  /** Returns every main and sub as a flat list (no nested subCategories on mains). */
  async findAll(): Promise<MarketplaceCategoryResponseDto[]> {
    const [mains, subs] = await Promise.all([
      this.mainRepository.find({
        relations: { createdBy: true, subCategories: true },
        order: { id: 'ASC' },
      }),
      this.subRepository.find({
        relations: { createdBy: true, mainCategory: true },
        order: { id: 'ASC' },
      }),
    ]);

    return [
      ...mains.map((main) => toMainCategoryResponse(main)),
      ...subs.map((sub) => toSubCategoryResponse(sub)),
    ];
  }

  /** Returns mains only, each with nested `subCategories` for tree/table UIs. */
  async findMainCategories(): Promise<MarketplaceCategoryResponseDto[]> {
    const mains = await this.mainRepository.find({
      relations: { createdBy: true, subCategories: { createdBy: true } },
      order: { id: 'ASC' },
    });

    return mains.map((main) =>
      toMainCategoryResponse(main, { includeSubCategories: true }),
    );
  }

  /** Lists all subs belonging to one main (used by GET /mains/:mainId/sub-categories). */
  async findSubCategoriesByMainId(
    mainId: string,
  ): Promise<MarketplaceCategoryResponseDto[]> {
    await this.assertMainCategory(mainId);
    const subs = await this.subRepository.find({
      where: { mainCategory: { id: mainId } },
      relations: { createdBy: true, mainCategory: true },
      order: { id: 'ASC' },
    });

    return subs.map((sub) => toSubCategoryResponse(sub));
  }

  /** Resolves a single category by ID prefix — MC* → main, MSC* → sub. */
  async findOne(id: string): Promise<MarketplaceCategoryResponseDto> {
    if (isMarketplaceMainCategoryId(id)) {
      return this.findMainOne(id);
    }
    if (isMarketplaceSubCategoryId(id)) {
      return this.findSubOne(id);
    }

    throw new NotFoundException(`Marketplace category "${id}" not found`);
  }

  /** Fetches one main by id, including its sub categories and creators. */
  async findMainOne(id: string): Promise<MarketplaceCategoryResponseDto> {
    const main = await this.mainRepository.findOne({
      where: { id },
      relations: { createdBy: true, subCategories: { createdBy: true } },
    });
    if (!main) {
      throw new NotFoundException(`Main category "${id}" not found`);
    }
    return toMainCategoryResponse(main, { includeSubCategories: true });
  }

  /** Fetches one sub by id, including parent main and creator. */
  async findSubOne(id: string): Promise<MarketplaceCategoryResponseDto> {
    const sub = await this.subRepository.findOne({
      where: { id },
      relations: { createdBy: true, mainCategory: true },
    });
    if (!sub) {
      throw new NotFoundException(`Sub category "${id}" not found`);
    }
    return toSubCategoryResponse(sub);
  }

  /** Unified update — routes to updateMain or updateSub based on ID prefix. */
  async update(
    id: string,
    updateDto: UpdateMarketplaceCategoryDto,
  ): Promise<MarketplaceCategoryResponseDto> {
    if (isMarketplaceMainCategoryId(id)) {
      return this.updateMain(id, updateDto);
    }
    if (isMarketplaceSubCategoryId(id)) {
      return this.updateSub(id, updateDto);
    }
    throw new NotFoundException(`Marketplace category "${id}" not found`);
  }

  /** Partial update of main category name/description only. */
  async updateMain(
    id: string,
    updateDto: UpdateMarketplaceMainCategoryDto,
  ): Promise<MarketplaceCategoryResponseDto> {
    const main = await this.mainRepository.findOne({ where: { id } });
    if (!main) {
      throw new NotFoundException(`Main category "${id}" not found`);
    }

    if (updateDto.categoryName !== undefined) {
      main.categoryName = updateDto.categoryName;
    }
    if (updateDto.categoryDescription !== undefined) {
      main.categoryDescription = updateDto.categoryDescription ?? null;
    }

    await this.mainRepository.save(main);
    return this.findMainOne(id);
  }

  /**
   * Partial update of sub category fields.
   * Can re-parent via `mainCategoryId` or legacy `parentId`.
   */
  async updateSub(
    id: string,
    updateDto: UpdateMarketplaceSubCategoryDto,
  ): Promise<MarketplaceCategoryResponseDto> {
    const sub = await this.subRepository.findOne({
      where: { id },
      relations: { mainCategory: true },
    });
    if (!sub) {
      throw new NotFoundException(`Sub category "${id}" not found`);
    }

    if (updateDto.categoryName !== undefined) {
      sub.categoryName = updateDto.categoryName;
    }
    if (updateDto.categoryDescription !== undefined) {
      sub.categoryDescription = updateDto.categoryDescription ?? null;
    }

    const nextMainId = updateDto.mainCategoryId ?? updateDto.parentId;
    if (nextMainId !== undefined) {
      sub.mainCategory = await this.assertMainCategory(nextMainId);
    }

    await this.subRepository.save(sub);
    return this.findSubOne(id);
  }

  /** Unified delete — routes to removeMain or removeSub based on ID prefix. */
  async remove(id: string): Promise<void> {
    if (isMarketplaceMainCategoryId(id)) {
      return this.removeMain(id);
    }
    if (isMarketplaceSubCategoryId(id)) {
      return this.removeSub(id);
    }
    throw new NotFoundException(`Marketplace category "${id}" not found`);
  }

  /**
   * Deletes a main category only when it has no subs.
   * Prevents orphaning or cascade issues.
   */
  async removeMain(id: string): Promise<void> {
    const main = await this.mainRepository.findOne({
      where: { id },
      relations: { subCategories: true },
    });
    if (!main) {
      throw new NotFoundException(`Main category "${id}" not found`);
    }
    if (main.subCategories?.length > 0) {
      throw new BadRequestException(
        `Cannot delete main category "${id}" while it has sub categories`,
      );
    }
    await this.mainRepository.delete({ id });
  }

  /** Deletes a sub category by id (no children to check). */
  async removeSub(id: string): Promise<void> {
    const sub = await this.subRepository.findOne({ where: { id } });
    if (!sub) {
      throw new NotFoundException(`Sub category "${id}" not found`);
    }
    await this.subRepository.delete({ id });
  }

  /** Scans existing MC ids and returns the next formatted main id (e.g. MC003). */
  private async generateNextMainId(): Promise<string> {
    const rows = await this.mainRepository.find({ select: { id: true } });
    const nextSequence =
      maxMarketplaceMainCategorySequence(rows.map((row) => row.id)) + 1;
    return formatMarketplaceMainCategoryId(nextSequence);
  }

  /** Scans existing MSC ids and returns the next formatted sub id (e.g. MSC005). */
  private async generateNextSubId(): Promise<string> {
    const rows = await this.subRepository.find({ select: { id: true } });
    const nextSequence =
      maxMarketplaceSubCategorySequence(rows.map((row) => row.id)) + 1;
    return formatMarketplaceSubCategoryId(nextSequence);
  }

  /** Loads a main by id or throws NotFoundException — used before sub create/update. */
  private async assertMainCategory(
    mainId: string,
  ): Promise<MarketplaceMainCategory> {
    const main = await this.mainRepository.findOne({ where: { id: mainId } });
    if (!main) {
      throw new NotFoundException(`Main category "${mainId}" not found`);
    }
    return main;
  }
}
