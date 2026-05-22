import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Company } from './entities/company.entity';
import { User } from '../user/entities/user.entity';
import { BusinessCategory } from '../business-categories/entities/business-category.entity';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    private readonly configService: ConfigService,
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
      password,
      passwordConfirm,
      addressLine1,
      addressLine2,
      addressLine3,
      postalCode,
      companyLogo,
      countryId,
      businessCategoryId,
    } = createCompanyDto;

    // 1. Password confirmation validation
    if (password !== passwordConfirm) {
      throw new BadRequestException(
        'Password and password confirmation do not match',
      );
    }

    // 2. Uniqueness check for email and code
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

    // 3. Hash password
    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
      10,
    );
    const hashed = await bcrypt.hash(password, saltRounds);

    // 4. Create and save the company entity
    const company = this.companyRepository.create({
      companyName,
      companyCode,
      companyEmail,
      companyPhone: companyPhone ?? null,
      whatsappNumber: whatsappNumber ?? null,
      passwordHash: hashed,
      addressLine1: addressLine1 ?? null,
      addressLine2: addressLine2 ?? null,
      addressLine3: addressLine3 ?? null,
      postalCode: postalCode ?? null,
      companyLogo: companyLogo ?? null,
      countryId: countryId ?? null,
      createdBy: { uid: creatorUid } as User,
      businessCategory: { categoryId: businessCategoryId } as BusinessCategory,
    });

    return await this.companyRepository.save(company);
  }

  /** Retrieve all companies with their creator and business category */
  async findAll(): Promise<Company[]> {
    return await this.companyRepository.find({
      relations: {
        createdBy: true,
        businessCategory: true,
      },
    });
  }

  /** Find a single company by ID, or throw NotFoundException */
  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { cid: id },
      relations: {
        createdBy: true,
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
  ): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { cid: id },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    const {
      companyName,
      companyCode,
      companyEmail,
      companyPhone,
      whatsappNumber,
      password,
      passwordConfirm,
      addressLine1,
      addressLine2,
      addressLine3,
      postalCode,
      companyLogo,
      countryId,
      businessCategoryId,
    } = updateCompanyDto;

    // 1. Password confirmation validation & hashing (if provided)
    if (password !== undefined) {
      if (password !== passwordConfirm) {
        throw new BadRequestException(
          'Password and password confirmation do not match',
        );
      }
      const saltRounds = parseInt(
        this.configService.get<string>('BCRYPT_SALT_ROUNDS') || '10',
        10,
      );
      company.passwordHash = await bcrypt.hash(password, saltRounds);
    }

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
      company.businessCategory = {
        categoryId: businessCategoryId,
      } as BusinessCategory;
    }

    return await this.companyRepository.save(company);
  }

  /** Delete a company */
  async remove(id: string): Promise<void> {
    const company = await this.companyRepository.findOne({
      where: { cid: id },
    });
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }
    await this.companyRepository.delete(id);
  }
}
