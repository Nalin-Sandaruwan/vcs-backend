import { Test, TestingModule } from '@nestjs/testing';
import { VcsAdminController } from './vcs-admin.controller';
import { VcsAdminService } from './vcs-admin.service';

describe('VcsAdminController', () => {
  let controller: VcsAdminController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VcsAdminController],
      providers: [VcsAdminService],
    }).compile();

    controller = module.get<VcsAdminController>(VcsAdminController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
