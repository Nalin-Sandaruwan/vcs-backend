import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CompanyAdminModule } from '../company_admin/company_admin.module';
import { VcsAdminModule } from '../vcs_admin/vcs-admin.module';
import { ProductMainCategory } from '../product-categories/entities/product-main-category.entity';
import { ProductSubCategory } from '../product-categories/entities/product-sub-category.entity';
import { MarketplaceMainCategory } from '../marketplace-categories/entities/marketplace-main-category.entity';
import { MarketplaceSubCategory } from '../marketplace-categories/entities/marketplace-sub-category.entity';
import { CompanyAdmin } from '../company_admin/entities/company_admin.entity';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './entities/product.entity';
import { ProductRelationsValidator } from './utils/product-relations.validator';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductMainCategory,
      ProductSubCategory,
      MarketplaceMainCategory,
      MarketplaceSubCategory,
      CompanyAdmin,
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => CompanyAdminModule),
    forwardRef(() => VcsAdminModule),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductRelationsValidator],
  exports: [ProductsService],
})
export class ProductsModule {}
