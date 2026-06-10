import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../vcs_admin/entities/vcs-admin.entity';
import {
  COMPANY_LOGO_ALLOWED_MIME_TYPES,
  COMPANY_LOGO_MAX_BYTES,
  COMPANY_LOGO_UPLOAD_DIR,
} from './upload.constants';

const companyLogoUploadPath = join(process.cwd(), COMPANY_LOGO_UPLOAD_DIR);

function ensureUploadDir() {
  if (!existsSync(companyLogoUploadPath)) {
    mkdirSync(companyLogoUploadPath, { recursive: true });
  }
}

@ApiTags('upload')
@Controller('upload')
export class UploadController {
  @Post('company-logo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Upload a company logo image (max 2MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse({
    description: 'Logo uploaded; returns relative path to store on company',
    schema: {
      example: { path: '/uploads/company-logos/a1b2c3.png' },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized access' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (
          _req: Request,
          _file: Express.Multer.File,
          cb: (error: Error | null, destination: string) => void,
        ) => {
          ensureUploadDir();
          cb(null, companyLogoUploadPath);
        },
        filename: (
          _req: Request,
          file: Express.Multer.File,
          cb: (error: Error | null, filename: string) => void,
        ) => {
          const ext = extname(file.originalname).toLowerCase() || '.png';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: COMPANY_LOGO_MAX_BYTES },
      fileFilter: (
        _req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null, acceptFile: boolean) => void,
      ) => {
        if (
          !COMPANY_LOGO_ALLOWED_MIME_TYPES.includes(
            file.mimetype as (typeof COMPANY_LOGO_ALLOWED_MIME_TYPES)[number],
          )
        ) {
          cb(
            new BadRequestException(
              'Only JPEG, PNG, GIF, and WebP images are allowed',
            ),
            false,
          );
          return;
        }
        cb(null, true);
      },
    }),
  )
  uploadCompanyLogo(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Logo file is required');
    }

    return {
      path: `/${COMPANY_LOGO_UPLOAD_DIR}/${file.filename}`.replace(/\\/g, '/'),
    };
  }
}
