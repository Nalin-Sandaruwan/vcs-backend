import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductCategoryDto } from './dto/create-product-category.dto';
import { CreateProductMainCategoryDto } from './dto/create-product-main-category.dto';
import { CreateProductSubCategoryDto } from './dto/create-product-sub-category.dto';
import { ProductCategoryResponseDto } from './dto/product-category-response.dto';
import { UpdateProductMainCategoryDto } from './dto/update-product-main-category.dto';
import { UpdateProductSubCategoryDto } from './dto/update-product-sub-category.dto';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto';
import { ProductMainCategory } from './entities/product-main-category.entity';
import { ProductSubCategory } from './entities/product-sub-category.entity';
import { CompanyAdmin } from '../company_admin/entities/company_admin.entity';
import {
  formatProductMainCategoryId,
  isProductMainCategoryId,
  maxProductMainCategorySequence,
} from './utils/product-main-category-id.util';
import {
  formatProductSubCategoryId,
  isProductSubCategoryId,
  maxProductSubCategorySequence,
} from './utils/product-sub-category-id.util';
import {
  toMainCategoryResponse,
  toSubCategoryResponse,
} from './utils/product-category.mapper';

/**
 * Product category hierarchy: main (MPC####) and sub (SPC####) tables.
 * ID prefix routes each request to the correct repository.
 */
@Injectable()
export class ProductCategoriesService {
  constructor(
    @InjectRepository(ProductMainCategory)
    private readonly mainRepository: Repository<ProductMainCategory>,
    @InjectRepository(ProductSubCategory)
    private readonly subRepository: Repository<ProductSubCategory>,
  ) {}

  async create(
    createDto: CreateProductCategoryDto,
    creatorUid?: string,
  ): Promise<ProductCategoryResponseDto> {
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

  async createMain(
    createDto: CreateProductMainCategoryDto,
    creatorUid?: string,
  ): Promise<ProductCategoryResponseDto> {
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

  async createSubCategory(
    mainId: string,
    createDto: CreateProductSubCategoryDto,
    creatorUid?: string,
  ): Promise<ProductCategoryResponseDto> {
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

  async findAll(): Promise<ProductCategoryResponseDto[]> {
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

  async findMainCategories(): Promise<ProductCategoryResponseDto[]> {
    const mains = await this.mainRepository.find({
      relations: { createdBy: true, subCategories: { createdBy: true } },
      order: { id: 'ASC' },
    });

    return mains.map((main) =>
      toMainCategoryResponse(main, { includeSubCategories: true }),
    );
  }

  async findSubCategoriesByMainId(
    mainId: string,
  ): Promise<ProductCategoryResponseDto[]> {
    await this.assertMainCategory(mainId);
    const subs = await this.subRepository.find({
      where: { mainCategory: { id: mainId } },
      relations: { createdBy: true, mainCategory: true },
      order: { id: 'ASC' },
    });

    return subs.map((sub) => toSubCategoryResponse(sub));
  }

  async findOne(id: string): Promise<ProductCategoryResponseDto> {
    if (isProductMainCategoryId(id)) {
      return this.findMainOne(id);
    }
    if (isProductSubCategoryId(id)) {
      return this.findSubOne(id);
    }

    throw new NotFoundException(`Product category "${id}" not found`);
  }

  async findMainOne(id: string): Promise<ProductCategoryResponseDto> {
    const main = await this.mainRepository.findOne({
      where: { id },
      relations: { createdBy: true, subCategories: { createdBy: true } },
    });
    if (!main) {
      throw new NotFoundException(`Main product category "${id}" not found`);
    }
    return toMainCategoryResponse(main, { includeSubCategories: true });
  }

  async findSubOne(id: string): Promise<ProductCategoryResponseDto> {
    const sub = await this.subRepository.findOne({
      where: { id },
      relations: { createdBy: true, mainCategory: true },
    });
    if (!sub) {
      throw new NotFoundException(`Sub product category "${id}" not found`);
    }
    return toSubCategoryResponse(sub);
  }

  async update(
    id: string,
    updateDto: UpdateProductCategoryDto,
  ): Promise<ProductCategoryResponseDto> {
    if (isProductMainCategoryId(id)) {
      return this.updateMain(id, updateDto);
    }
    if (isProductSubCategoryId(id)) {
      return this.updateSub(id, updateDto);
    }
    throw new NotFoundException(`Product category "${id}" not found`);
  }

  async updateMain(
    id: string,
    updateDto: UpdateProductMainCategoryDto,
  ): Promise<ProductCategoryResponseDto> {
    const main = await this.mainRepository.findOne({ where: { id } });
    if (!main) {
      throw new NotFoundException(`Main product category "${id}" not found`);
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

  async updateSub(
    id: string,
    updateDto: UpdateProductSubCategoryDto,
  ): Promise<ProductCategoryResponseDto> {
    const sub = await this.subRepository.findOne({
      where: { id },
      relations: { mainCategory: true },
    });
    if (!sub) {
      throw new NotFoundException(`Sub product category "${id}" not found`);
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

  async remove(id: string): Promise<void> {
    if (isProductMainCategoryId(id)) {
      return this.removeMain(id);
    }
    if (isProductSubCategoryId(id)) {
      return this.removeSub(id);
    }
    throw new NotFoundException(`Product category "${id}" not found`);
  }

  async removeMain(id: string): Promise<void> {
    const main = await this.mainRepository.findOne({
      where: { id },
      relations: { subCategories: true },
    });
    if (!main) {
      throw new NotFoundException(`Main product category "${id}" not found`);
    }
    if (main.subCategories?.length > 0) {
      throw new BadRequestException(
        `Cannot delete main product category "${id}" while it has sub categories`,
      );
    }
    await this.mainRepository.delete({ id });
  }

  async removeSub(id: string): Promise<void> {
    const sub = await this.subRepository.findOne({ where: { id } });
    if (!sub) {
      throw new NotFoundException(`Sub product category "${id}" not found`);
    }
    await this.subRepository.delete({ id });
  }

  private async generateNextMainId(): Promise<string> {
    const rows = await this.mainRepository.find({ select: { id: true } });
    const nextSequence =
      maxProductMainCategorySequence(rows.map((row) => row.id)) + 1;
    return formatProductMainCategoryId(nextSequence);
  }

  private async generateNextSubId(): Promise<string> {
    const rows = await this.subRepository.find({ select: { id: true } });
    const nextSequence =
      maxProductSubCategorySequence(rows.map((row) => row.id)) + 1;
    return formatProductSubCategoryId(nextSequence);
  }

  private async assertMainCategory(
    mainId: string,
  ): Promise<ProductMainCategory> {
    const main = await this.mainRepository.findOne({ where: { id: mainId } });
    if (!main) {
      throw new NotFoundException(`Main product category "${mainId}" not found`);
    }
    return main;
  }
}
