import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { VcsAdminModule } from '../vcs_admin/vcs-admin.module';
import { BusinessCategoriesService } from './business-categories.service';
import { BusinessCategoriesController } from './business-categories.controller';
import { BusinessCategory } from './entities/business-category.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BusinessCategory]),
    forwardRef(() => AuthModule),
    forwardRef(() => VcsAdminModule),
  ],
  controllers: [BusinessCategoriesController],
  providers: [BusinessCategoriesService],
})
export class BusinessCategoriesModule {}
