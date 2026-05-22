import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBusinessCategoryDto {
  @ApiProperty({ description: 'Name of the category', maxLength: 150 })
  @IsNotEmpty()
  @IsString()
  categoryName!: string;

  @ApiPropertyOptional({
    description: 'Optional description of the category',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  categoryDescription?: string;

  // Optional: allow passing creator uid (controller will prefer authenticated user)
  @ApiPropertyOptional({
    description: 'UID of creator (usually inferred from auth)',
  })
  @IsOptional()
  @IsString()
  createdByUid?: string;
}
