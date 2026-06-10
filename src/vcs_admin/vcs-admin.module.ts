import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VcsAdminService } from './vcs-admin.service';
import { VcsAdminController } from './vcs-admin.controller';
import { VcsAdminAuthController } from './auth/vcs-admin-auth.controller';
import { VcsAdminAuthService } from './auth/vcs-admin-auth.service';
import { VcsAdmin } from './entities/vcs-admin.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([VcsAdmin]), forwardRef(() => AuthModule)],
  controllers: [VcsAdminController, VcsAdminAuthController],
  providers: [VcsAdminService, VcsAdminAuthService],
  exports: [VcsAdminService, VcsAdminAuthService, TypeOrmModule],
})
export class VcsAdminModule {}
