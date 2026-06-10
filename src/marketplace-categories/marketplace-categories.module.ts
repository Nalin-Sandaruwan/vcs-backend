import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CompanyAdminModule } from '../company_admin/company_admin.module';
import { VcsAdminModule } from '../vcs_admin/vcs-admin.module';
import { MarketplaceCategoriesService } from './marketplace-categories.service';
import { MarketplaceCategoriesController } from './marketplace-categories.controller';
import { MarketplaceMainCategory } from './entities/marketplace-main-category.entity';
import { MarketplaceSubCategory } from './entities/marketplace-sub-category.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MarketplaceMainCategory,
      MarketplaceSubCategory,
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => CompanyAdminModule),
    forwardRef(() => VcsAdminModule),
  ],
  controllers: [MarketplaceCategoriesController],
  providers: [MarketplaceCategoriesService],
  exports: [MarketplaceCategoriesService],
})
export class MarketplaceCategoriesModule {}
