import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductCategoriesService } from './product-categories.service';
import { ProductMainCategory } from './entities/product-main-category.entity';
import { ProductSubCategory } from './entities/product-sub-category.entity';

describe('ProductCategoriesService', () => {
  let service: ProductCategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductCategoriesService,
        {
          provide: getRepositoryToken(ProductMainCategory),
          useValue: {},
        },
        {
          provide: getRepositoryToken(ProductSubCategory),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<ProductCategoriesService>(ProductCategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
