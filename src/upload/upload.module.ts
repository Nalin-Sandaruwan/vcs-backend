import { Module, forwardRef } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { AuthModule } from '../auth/auth.module';
import { VcsAdminModule } from '../vcs_admin/vcs-admin.module';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => VcsAdminModule)],
  controllers: [UploadController],
})
export class UploadModule {}
