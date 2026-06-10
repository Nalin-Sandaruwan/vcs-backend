import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';



export class ResetPasswordDto {

  @ApiProperty({ example: 'admin@example.com' })

  @IsEmail()

  @IsNotEmpty()

  email!: string;



  @ApiProperty({ description: '6-digit OTP from email', example: '123456' })

  @Matches(/^\d{6}$/, { message: 'OTP must be a 6-digit code' })

  otp!: string;



  @ApiProperty({ example: 'newSecurePass123' })

  @IsString()

  @MinLength(6)

  password!: string;



  @ApiProperty({ example: 'newSecurePass123' })

  @IsString()

  @MinLength(6)

  passwordConfirm!: string;

}


