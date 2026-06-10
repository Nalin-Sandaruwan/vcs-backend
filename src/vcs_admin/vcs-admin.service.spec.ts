import { Test, TestingModule } from '@nestjs/testing';
import { VcsAdminService } from './vcs-admin.service';

describe('VcsAdminService', () => {
  let service: VcsAdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VcsAdminService],
    }).compile();

    service = module.get<VcsAdminService>(VcsAdminService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
