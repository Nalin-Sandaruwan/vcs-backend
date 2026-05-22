import { Test, TestingModule } from '@nestjs/testing';
import { BusinessCategoriesController } from './business-categories.controller';
import { BusinessCategoriesService } from './business-categories.service';

describe('BusinessCategoriesController', () => {
  let controller: BusinessCategoriesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusinessCategoriesController],
      providers: [BusinessCategoriesService],
    }).compile();

    controller = module.get<BusinessCategoriesController>(
      BusinessCategoriesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
