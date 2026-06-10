import {
  IsBoolean,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Update payload for company admins.
 * Email and password cannot be changed here — use auth forgot/reset password flows.
 */
export class UpdateCompanyAdminDto {
  @ApiProperty({ example: 'Alice', required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  firstName?: string;

  @ApiProperty({ example: 'Smith', required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ example: '+1234567890', required: false })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ description: 'Is active', required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ description: 'Email verification status', required: false })
  @IsOptional()
  @IsBoolean()
  emailVerification?: boolean;

  @ApiProperty({
    example: 'COMP-101',
    required: false,
    description: 'Empty string unassigns company',
  })
  @IsOptional()
  @IsString()
  companyCode?: string;
}
