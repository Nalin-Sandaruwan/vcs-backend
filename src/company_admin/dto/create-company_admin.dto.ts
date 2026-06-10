import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsBoolean,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCompanyAdminDto {
  @ApiProperty({ example: 'admin@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Alice' })
  @IsNotEmpty()
  @IsString()
  firstName!: string;

  @ApiProperty({ example: 'Smith' })
  @IsNotEmpty()
  @IsString()
  lastName!: string;

  @ApiProperty({ example: '+1234567890', required: false })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ example: 'securePass123' })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ example: 'securePass123' })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  passwordConfirm!: string;

  @ApiProperty({ description: 'Is active', default: true })
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ description: 'Email verification status', default: false })
  @IsBoolean()
  emailVerification?: boolean;

  @ApiProperty({ example: 'COMP-101', required: false })
  @IsOptional()
  @IsString()
  companyCode?: string;
}
