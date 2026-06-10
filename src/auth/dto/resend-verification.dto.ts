import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendVerificationDto {
  @ApiProperty({ description: 'Account email address' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;
}
