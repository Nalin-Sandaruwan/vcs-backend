import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { Company } from './entities/company.entity';
import { BusinessCategory } from '../business-categories/entities/business-category.entity';
import { VcsAdmin } from '../vcs_admin/entities/vcs-admin.entity';
import { AuthModule } from '../auth/auth.module';
import { VcsAdminModule } from '../vcs_admin/vcs-admin.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, BusinessCategory, VcsAdmin]),
    forwardRef(() => AuthModule),
    forwardRef(() => VcsAdminModule),
  ],
  controllers: [CompanyController],
  providers: [CompanyService],
  exports: [CompanyService],
})
export class CompanyModule {}
