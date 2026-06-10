import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Company } from './entities/company.entity';
import { VcsAdmin } from '../vcs_admin/entities/vcs-admin.entity';
import { BusinessCategory } from '../business-categories/entities/business-category.entity';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(BusinessCategory)
    private readonly businessCategoryRepository: Repository<BusinessCategory>,
    @InjectRepository(VcsAdmin)
    private readonly vcsAdminRepository: Repository<VcsAdmin>,
  ) {}

  /** Create a new company with hashed password and relationships */
  async create(
    createCompanyDto: CreateCompanyDto,
    creatorUid: string,
  ): Promise<Company> {
    const {
      companyName,
      companyCode,
      companyEmail,
      companyPhone,
      whatsappNumber,
      addressLine1,
      addressLine2,
      addressLine3,
      postalCode,
      companyLogo,
      countryId,
      businessCategoryId,
    } = createCompanyDto;

    // 1. Uniqueness check for email and code
    const existingCode = await this.companyRepository.findOne({
      where: { companyCode },
    });
    if (existingCode) {
      throw new ConflictException(
        `A company with code "${companyCode}" already exists`,
      );
    }

    const existingEmail = await this.companyRepository.findOne({
      where: { companyEmail },
    });
    if (existingEmail) {
      throw new ConflictException(
        `A company with email "${companyEmail}" already exists`,
      );
    }

    const category = await this.businessCategoryRepository.findOne({
      where: { id: businessCategoryId },
    });
    if (!category) {
      throw new BadRequestException(
        `Business category with id "${businessCategoryId}" does not exist. Create a category first or choose a valid category.`,
      );
    }

    const creator = await this.vcsAdminRepository.findOne({
      where: { id: creatorUid as any },
    });
    if (!creator) {
      throw new BadRequestException(
        `VCS admin with id ${creatorUid} does not exist.`,
      );
    }

    // 2. Create and save the company entity
    const company = this.companyRepository.create({
      companyName,
      companyCode,
      companyEmail,
      companyPhone: companyPhone ?? null,
      whatsappNumber: whatsappNumber ?? null,
      addressLine1: addressLine1 ?? null,
      addressLine2: addressLine2 ?? null,
      addressLine3: addressLine3 ?? null,
      postalCode: postalCode ?? null,
      companyLogo: companyLogo ?? null,
      countryId: countryId ?? null,
      createdBy: creator,
      businessCategory: category,
    });

    const saved = await this.companyRepository.save(company);
    return this.findOne(String(saved.id));
  }

  /** Retrieve all companies with creator, last updater, and category */
  async findAll(): Promise<Company[]> {
    return await this.companyRepository.find({
      relations: {
        createdBy: true,
        updatedBy: true,
        businessCategory: true,
      },
      order: { updatedAt: 'DESC' },
    });
  }

  /** Find a single company by ID, or throw NotFoundException */
  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: {
        createdBy: true,
        updatedBy: true,
        businessCategory: true,
      },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    return company;
  }

  /** Update an existing company */
  async update(
    id: string,
    updateCompanyDto: UpdateCompanyDto,
    updaterUid?: string,
  ): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    if (updaterUid) {
      const updater = await this.vcsAdminRepository.findOne({
        where: { id: updaterUid as any },
      });
      if (!updater) {
        throw new BadRequestException(
          `VCS admin with id ${updaterUid} does not exist.`,
        );
      }
      company.updatedBy = updater;
    }

    const {
      companyName,
      companyCode,
      companyEmail,
      companyPhone,
      whatsappNumber,
      addressLine1,
      addressLine2,
      addressLine3,
      postalCode,
      companyLogo,
      countryId,
      businessCategoryId,
    } = updateCompanyDto;

    // 2. Uniqueness check for code
    if (companyCode !== undefined && companyCode !== company.companyCode) {
      const existingCode = await this.companyRepository.findOne({
        where: { companyCode },
      });
      if (existingCode) {
        throw new ConflictException(
          `A company with code "${companyCode}" already exists`,
        );
      }
      company.companyCode = companyCode;
    }

    // 3. Uniqueness check for email
    if (companyEmail !== undefined && companyEmail !== company.companyEmail) {
      const existingEmail = await this.companyRepository.findOne({
        where: { companyEmail },
      });
      if (existingEmail) {
        throw new ConflictException(
          `A company with email "${companyEmail}" already exists`,
        );
      }
      company.companyEmail = companyEmail;
    }

    // 4. Update basic fields
    if (companyName !== undefined) company.companyName = companyName;
    if (companyPhone !== undefined) company.companyPhone = companyPhone ?? null;
    if (whatsappNumber !== undefined)
      company.whatsappNumber = whatsappNumber ?? null;
    if (addressLine1 !== undefined) company.addressLine1 = addressLine1 ?? null;
    if (addressLine2 !== undefined) company.addressLine2 = addressLine2 ?? null;
    if (addressLine3 !== undefined) company.addressLine3 = addressLine3 ?? null;
    if (postalCode !== undefined) company.postalCode = postalCode ?? null;
    if (companyLogo !== undefined) company.companyLogo = companyLogo ?? null;
    if (countryId !== undefined) company.countryId = countryId ?? null;

    // 5. Update relationships
    if (businessCategoryId !== undefined) {
      const category = await this.businessCategoryRepository.findOne({
        where: { id: businessCategoryId },
      });
      if (!category) {
        throw new BadRequestException(
          `Business category with id "${businessCategoryId}" does not exist.`,
        );
      }
      company.businessCategory = category;
    }

    await this.companyRepository.save(company);
    return this.findOne(id);
  }

  /** Delete a company */
  async remove(id: string): Promise<void> {
    const company = await this.companyRepository.findOne({
      where: { id },
    });
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }
    await this.companyRepository.delete({ id });
  }
}
