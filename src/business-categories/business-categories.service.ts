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
import { User } from '../user/entities/user.entity';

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

    const category = this.categoryRepository.create({
      categoryName,
      categoryDescription: categoryDescription ?? null,
      createdBy: { uid } as User,
    });

    return await this.categoryRepository.save(category);
  }

  async findAll(): Promise<BusinessCategory[]> {
    return await this.categoryRepository.find({
      relations: { createdBy: true },
    });
  }

  async findOne(id: number): Promise<BusinessCategory> {
    return await this.categoryRepository.findOneOrFail({
      where: { categoryId: id },
      relations: { createdBy: true },
    });
  }

  async update(
    id: number,
    updateBusinessCategoryDto: UpdateBusinessCategoryDto,
  ): Promise<BusinessCategory> {
    const category = await this.categoryRepository.findOne({
      where: { categoryId: id },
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

  async remove(id: number): Promise<void> {
    await this.categoryRepository.delete(id);
  }
}
