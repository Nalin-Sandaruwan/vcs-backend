import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CompanyAdminModule } from '../company_admin/company_admin.module';
import { VcsAdminModule } from '../vcs_admin/vcs-admin.module';
import { ProductCategoriesService } from './product-categories.service';
import { ProductCategoriesController } from './product-categories.controller';
import { ProductMainCategory } from './entities/product-main-category.entity';
import { ProductSubCategory } from './entities/product-sub-category.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductMainCategory, ProductSubCategory]),
    forwardRef(() => AuthModule),
    forwardRef(() => CompanyAdminModule),
    forwardRef(() => VcsAdminModule),
  ],
  controllers: [ProductCategoriesController],
  providers: [ProductCategoriesService],
  exports: [ProductCategoriesService],
})
export class ProductCategoriesModule {}
