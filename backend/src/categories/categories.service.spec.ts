import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriesService } from './categories.service';
import { Category } from './entities/category.entity';
import { NotFoundException } from '@nestjs/common';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let repository: Repository<Category>;

  const mockCategory = {
    id: 1,
    name: 'Test Category',
    description: 'Test Description',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: getRepositoryToken(Category),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    repository = module.get<Repository<Category>>(getRepositoryToken(Category));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a category', async () => {
      const createCategoryDto = {
        name: 'Test Category',
        description: 'Test Description',
      };

      jest.spyOn(repository, 'create').mockReturnValue(mockCategory as any);
      jest.spyOn(repository, 'save').mockResolvedValue(mockCategory as any);

      const result = await service.create(createCategoryDto);

      expect(result).toEqual(mockCategory);
    });
  });

  describe('findAll', () => {
    it('should return an array of categories', async () => {
      jest.spyOn(repository, 'find').mockResolvedValue([mockCategory] as any);

      const result = await service.findAll();

      expect(result).toEqual([mockCategory]);
      expect(repository.find).toHaveBeenCalledWith({ relations: ['events'] });
    });
  });

  describe('findOne', () => {
    it('should return a single category', async () => {
      jest.spyOn(repository, 'findOne').mockResolvedValue(mockCategory as any);

      const result = await service.findOne(1);

      expect(result).toEqual(mockCategory);
    });

    it('should throw NotFoundException if category not found', async () => {
      jest.spyOn(repository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a category', async () => {
      const updateCategoryDto = { name: 'Updated Category' };
      const updatedCategory = { ...mockCategory, ...updateCategoryDto };

      jest.spyOn(repository, 'findOne').mockResolvedValue(mockCategory as any);
      jest.spyOn(repository, 'save').mockResolvedValue(updatedCategory as any);

      const result = await service.update(1, updateCategoryDto);

      expect(result.name).toEqual('Updated Category');
    });
  });

  describe('remove', () => {
    it('should remove a category', async () => {
      jest.spyOn(repository, 'findOne').mockResolvedValue(mockCategory as any);
      jest.spyOn(repository, 'remove').mockResolvedValue(mockCategory as any);

      await service.remove(1);

      expect(repository.remove).toHaveBeenCalledWith(mockCategory);
    });
  });
});
