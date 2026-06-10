import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBusinessCategoryDto } from './dto/create-business-category.dto';
import { UpdateBusinessCategoryDto } from './dto/update-business-category.dto';
import { BusinessCategory } from './entities/business-category.entity';
import { VcsAdmin } from '../vcs_admin/entities/vcs-admin.entity';
import {
  formatBusinessCategoryId,
  maxBusinessCategorySequence,
} from './utils/business-category-id.util';

@Injectable()
export class BusinessCategoriesService {
  constructor(
    @InjectRepository(BusinessCategory)
    private readonly categoryRepository: Repository<BusinessCategory>,
  ) {}

  async create(
    createBusinessCategoryDto: CreateBusinessCategoryDto,
    creatorUid?: string,
  ): Promise<BusinessCategory> {
    const { categoryName, categoryDescription, createdByUid } =
      createBusinessCategoryDto;
    const uid = creatorUid ?? createdByUid;
    if (!uid) {
      throw new BadRequestException('Creator user id is required');
    }

    const id = await this.generateNextId();

    const category = this.categoryRepository.create({
      id,
      categoryName,
      categoryDescription: categoryDescription ?? null,
      createdBy: { id: uid } as VcsAdmin,
    });

    return await this.categoryRepository.save(category);
  }

  /** Next code in BS001, BS002, ... sequence (stored as primary key). */
  private async generateNextId(): Promise<string> {
    const rows = await this.categoryRepository.find({ select: { id: true } });
    const nextSequence = maxBusinessCategorySequence(rows.map((row) => row.id)) + 1;
    return formatBusinessCategoryId(nextSequence);
  }

  async findAll(): Promise<BusinessCategory[]> {
    return await this.categoryRepository.find({
      relations: { createdBy: true },
    });
  }

  async findOne(id: string): Promise<BusinessCategory> {
    return await this.categoryRepository.findOneOrFail({
      where: { id },
      relations: { createdBy: true },
    });
  }

  async update(
    id: string,
    updateBusinessCategoryDto: UpdateBusinessCategoryDto,
  ): Promise<BusinessCategory> {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });
    if (!category) throw new NotFoundException('Business category not found');

    if (updateBusinessCategoryDto.categoryName !== undefined) {
      category.categoryName = updateBusinessCategoryDto.categoryName!;
    }
    if (updateBusinessCategoryDto.categoryDescription !== undefined) {
      category.categoryDescription =
        updateBusinessCategoryDto.categoryDescription ?? null;
    }

    return await this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    await this.categoryRepository.delete({ id });
  }
}
