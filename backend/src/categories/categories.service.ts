import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { SportNews } from './entities/sport-news.entity';
import { User } from '../users/entities/user.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateSportNewsDto } from './dto/create-sport-news.dto';
import { UpdateSportNewsDto } from './dto/update-sport-news.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(SportNews)
    private sportNewsRepository: Repository<SportNews>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = this.categoriesRepository.create(createCategoryDto);
    return this.categoriesRepository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return this.categoriesRepository.find({ relations: ['events'] });
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: { id },
      relations: ['events', 'news', 'news.author'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    Object.assign(category, updateCategoryDto);
    return this.categoriesRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);
    await this.categoriesRepository.remove(category);
  }

  // News logic
  async createNews(createDto: CreateSportNewsDto, author: any): Promise<SportNews> {
    const category = await this.findOne(createDto.categoryId);
    const userId = author.id || author.userId;

    // Authorization check
    if (author.role === 'sport_champion') {
      const userWithManaged = await this.usersRepository.findOne({
        where: { id: userId },
        relations: ['managedCategories'],
      });
      
      const isManaged = userWithManaged?.managedCategories.some(c => c.id === category.id);
      if (!isManaged) {
        throw new ForbiddenException('Non gestisci questa categoria sportiva');
      }
    }

    const news = this.sportNewsRepository.create({
      ...createDto,
      category,
      author: { id: userId } as User,
    });

    return this.sportNewsRepository.save(news);
  }

  async findAllNews(categoryId?: number): Promise<SportNews[]> {
    if (categoryId) {
      return this.sportNewsRepository.find({
        where: { category: { id: categoryId } },
        relations: ['category', 'author'],
        order: { createdAt: 'DESC' },
      });
    }
    return this.sportNewsRepository.find({
      relations: ['category', 'author'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOneNews(id: string): Promise<SportNews> {
    const news = await this.sportNewsRepository.findOne({
      where: { id },
      relations: ['category', 'author'],
    });

    if (!news) {
      throw new NotFoundException(`News with ID ${id} not found`);
    }

    return news;
  }

  async updateNews(id: string, updateDto: UpdateSportNewsDto, user: any): Promise<SportNews> {
    const news = await this.findOneNews(id);
    const userId = user.id || user.userId;

    // Authorization check
    if (user.role === 'sport_champion') {
      const userWithManaged = await this.usersRepository.findOne({
        where: { id: userId },
        relations: ['managedCategories'],
      });
      
      const isManaged = userWithManaged?.managedCategories.some(c => c.id === news.category.id);
      const isAuthor = news.author.id === userId;

      if (!isManaged && !isAuthor) {
        throw new ForbiddenException('Non puoi modificare questa news');
      }
    }

    Object.assign(news, updateDto);
    return this.sportNewsRepository.save(news);
  }

  async removeNews(id: string, user: any): Promise<void> {
    const news = await this.findOneNews(id);
    const userId = user.id || user.userId;

    // Authorization check
    if (user.role === 'sport_champion') {
      const userWithManaged = await this.usersRepository.findOne({
        where: { id: userId },
        relations: ['managedCategories'],
      });
      
      const isManaged = userWithManaged?.managedCategories.some(c => c.id === news.category.id);
      const isAuthor = news.author.id === userId;

      if (!isManaged && !isAuthor) {
        throw new ForbiddenException('Non puoi eliminare questa news');
      }
    }

    await this.sportNewsRepository.remove(news);
  }
}
