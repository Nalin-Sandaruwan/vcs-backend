import { Test, TestingModule } from '@nestjs/testing';
import { MarketplaceCategoriesService } from './marketplace-categories.service';

describe('MarketplaceCategoriesService', () => {
  let service: MarketplaceCategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MarketplaceCategoriesService],
    }).compile();

    service = module.get<MarketplaceCategoriesService>(MarketplaceCategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
