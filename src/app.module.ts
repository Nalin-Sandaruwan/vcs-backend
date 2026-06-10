import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { VcsAdminModule } from './vcs_admin/vcs-admin.module';
import { BusinessCategoriesModule } from './business-categories/business-categories.module';
import { CompanyModule } from './company/company.module';
import { CompanyAdminModule } from './company_admin/company_admin.module';
import { UploadModule } from './upload/upload.module';
import { MarketplaceCategoriesModule } from './marketplace-categories/marketplace-categories.module';
import { ProductCategoriesModule } from './product-categories/product-categories.module';
import { ProductsModule } from './products/products.module';
import ormConfig from './config/orm.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV
        ? [`.env.${process.env.NODE_ENV}`, '.env']
        : '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: ormConfig,
    }),
    AuthModule,
    VcsAdminModule,
    BusinessCategoriesModule,
    CompanyModule,
    CompanyAdminModule,
    UploadModule,
    MarketplaceCategoriesModule,
    ProductCategoriesModule,
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
