import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCompanyDto {
  @ApiProperty({
    example: 'Tech Corp',
    description: 'Name of the company',
    maxLength: 150,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  companyName!: string;

  @ApiProperty({
    example: 'TCORP',
    description: 'Unique code identifying the company',
    maxLength: 100,
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  companyCode!: string;

  @ApiProperty({
    example: 'info@techcorp.com',
    description: 'Unique email address of the company',
    maxLength: 255,
  })
  @IsEmail()
  @MaxLength(255)
  companyEmail!: string;

  @ApiPropertyOptional({
    example: '+1234567890',
    description: 'Phone number of the company',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  companyPhone?: string;

  @ApiPropertyOptional({
    example: '+1234567890',
    description: 'WhatsApp number of the company',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  whatsappNumber?: string;

  @ApiProperty({
    example: 'securePassword123',
    description: 'Password for company login/API access',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password!: string;

  @ApiProperty({
    example: 'securePassword123',
    description: 'Confirmation of the password',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  passwordConfirm!: string;

  @ApiPropertyOptional({
    example: '123 Main St',
    description: 'Address Line 1',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  addressLine1?: string;

  @ApiPropertyOptional({
    example: 'Suite 400',
    description: 'Address Line 2',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  addressLine2?: string;

  @ApiPropertyOptional({
    example: 'Downtown',
    description: 'Address Line 3',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  addressLine3?: string;

  @ApiPropertyOptional({
    example: '90210',
    description: 'Postal/Zip Code',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  postalCode?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/logo.png',
    description: 'URL or path to company logo',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  companyLogo?: string;

  @ApiPropertyOptional({ example: 1, description: 'ID of the country' })
  @IsOptional()
  @IsInt()
  countryId?: number;

  @ApiProperty({
    example: 1,
    description: 'ID of the associated business category',
  })
  @IsNotEmpty()
  @IsInt()
  businessCategoryId!: number;
}
