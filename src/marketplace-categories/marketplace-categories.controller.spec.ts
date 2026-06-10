import { Test, TestingModule } from '@nestjs/testing';
import { MarketplaceCategoriesController } from './marketplace-categories.controller';
import { MarketplaceCategoriesService } from './marketplace-categories.service';

describe('MarketplaceCategoriesController', () => {
  let controller: MarketplaceCategoriesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MarketplaceCategoriesController],
      providers: [MarketplaceCategoriesService],
    }).compile();

    controller = module.get<MarketplaceCategoriesController>(MarketplaceCategoriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
