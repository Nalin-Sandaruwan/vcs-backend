import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyAdminService } from './company_admin.service';
import { CompanyAdminController } from './company_admin.controller';
import { CompanyAdminAuthController } from './auth/company-admin-auth.controller';
import { CompanyAdminAuthService } from './auth/company-admin-auth.service';
import { CompanyAdmin } from './entities/company_admin.entity';
import { Company } from '../company/entities/company.entity';
import { VcsAdmin } from '../vcs_admin/entities/vcs-admin.entity';
import { AuthModule } from '../auth/auth.module';
import { VcsAdminModule } from '../vcs_admin/vcs-admin.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyAdmin, Company, VcsAdmin]),
    forwardRef(() => AuthModule),
    forwardRef(() => VcsAdminModule),
  ],
  controllers: [CompanyAdminController, CompanyAdminAuthController],
  providers: [CompanyAdminService, CompanyAdminAuthService],
  exports: [CompanyAdminService, CompanyAdminAuthService],
})
export class CompanyAdminModule {}
