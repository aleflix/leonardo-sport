import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Category } from '../categories/entities/category.entity';
import { SportChampionCandidacy } from './entities/sport-champion-candidacy.entity';
import { Site } from '../sites/entities/site.entity';
import { CreateCandidacyDto } from './dto/create-candidacy.dto';
import { ReviewCandidacyDto } from './dto/review-candidacy.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(SportChampionCandidacy)
    private candidacyRepository: Repository<SportChampionCandidacy>,
    @InjectRepository(Site)
    private sitesRepository: Repository<Site>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Handle preferred categories if provided
    let preferredCategories: Category[] = [];
    if (createUserDto.preferredCategoryIds && createUserDto.preferredCategoryIds.length > 0) {
      preferredCategories = await this.categoriesRepository.findBy({
        id: In(createUserDto.preferredCategoryIds),
      });
    }

    // Handle managed categories if provided
    let managedCategories: Category[] = [];
    if (createUserDto.managedCategoryIds && createUserDto.managedCategoryIds.length > 0) {
      managedCategories = await this.categoriesRepository.findBy({
        id: In(createUserDto.managedCategoryIds),
      });
    }

    const user = this.usersRepository.create({
      email: createUserDto.email,
      password: hashedPassword,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      employeeId: createUserDto.employeeId,
      role: createUserDto.role,
      sede: createUserDto.sede,
      preferredCategories,
      managedCategories,
      sites: await this.sitesRepository.findBy({ id: In(createUserDto.siteIds || []) }),
    });

    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['preferredCategories', 'sites'] });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['preferredCategories', 'managedCategories', 'sites'],
    });
  }

  async findOne(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['preferredCategories', 'managedCategories', 'sites'],
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOne({ 
      where: { id }, 
      relations: ['preferredCategories', 'managedCategories', 'sites'] 
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Handle sites if provided
    if (updateUserDto.siteIds !== undefined) {
      if (updateUserDto.siteIds.length > 0) {
        user.sites = await this.sitesRepository.findBy({
          id: In(updateUserDto.siteIds),
        });
      } else {
        user.sites = [];
      }
    }

    // Handle preferred categories if provided
    if (updateUserDto.preferredCategoryIds !== undefined) {
      if (updateUserDto.preferredCategoryIds.length > 0) {
        user.preferredCategories = await this.categoriesRepository.findBy({
          id: In(updateUserDto.preferredCategoryIds),
        });
      } else {
        user.preferredCategories = [];
      }
    }

    // Handle managed categories if provided
    if (updateUserDto.managedCategoryIds !== undefined) {
      if (updateUserDto.managedCategoryIds.length > 0) {
        user.managedCategories = await this.categoriesRepository.findBy({
          id: In(updateUserDto.managedCategoryIds),
        });
      } else {
        user.managedCategories = [];
      }
    }

    // Update other fields
    Object.assign(user, {
      email: updateUserDto.email ?? user.email,
      firstName: updateUserDto.firstName ?? user.firstName,
      lastName: updateUserDto.lastName ?? user.lastName,
      employeeId: updateUserDto.employeeId ?? user.employeeId,
      role: updateUserDto.role ?? user.role,
      sede: updateUserDto.sede ?? user.sede,
    });

    return this.usersRepository.save(user);
  }

  async remove(id: string) {
    return this.usersRepository.delete(id);
  }

  // Admin-specific methods
  async findWithBookings(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['preferredCategories', 'managedCategories', 'bookings', 'bookings.event', 'bookings.event.category'],
    });
  }

  async toggleActiveStatus(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    user.isActive = !user.isActive;
    return this.usersRepository.save(user);
  }

  async updateRole(id: string, role: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    user.role = role;
    return this.usersRepository.save(user);
  }

  async resetPassword(id: string, newPassword: string): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await this.usersRepository.save(user);
  }

  // Sport Champion Candidacy methods
  async submitCandidacy(userId: string, createCandidacyDto: CreateCandidacyDto): Promise<SportChampionCandidacy> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const category = await this.categoriesRepository.findOne({ where: { id: createCandidacyDto.categoryId } });
    if (!category) {
      throw new NotFoundException(`Category with ID ${createCandidacyDto.categoryId} not found`);
    }

    // Check if user already has a pending candidacy for this category
    const existingCandidacy = await this.candidacyRepository.findOne({
      where: { user: { id: userId }, status: 'pending', category: { id: category.id } },
    });

    if (existingCandidacy) {
      throw new BadRequestException('Hai già una candidatura in sospeso per questa categoria');
    }

    // Check if user is already a sport champion for this category
    if (user.role === 'sport_champion') {
      const userWithManaged = await this.usersRepository.findOne({
        where: { id: userId },
        relations: ['managedCategories'],
      });
      if (userWithManaged?.managedCategories.some(c => c.id === category.id)) {
        throw new BadRequestException('Sei già Sport Champion per questa categoria');
      }
    }

    const candidacy = this.candidacyRepository.create({
      user,
      category,
      motivation: createCandidacyDto.motivation,
      status: 'pending',
    });

    return this.candidacyRepository.save(candidacy);
  }

  async getAllCandidacies(): Promise<SportChampionCandidacy[]> {
    return this.candidacyRepository.find({
      relations: ['user', 'reviewedBy', 'category'],
      order: { createdAt: 'DESC' },
    });
  }

  async getCandidacy(id: string): Promise<SportChampionCandidacy> {
    const candidacy = await this.candidacyRepository.findOne({
      where: { id },
      relations: ['user', 'reviewedBy', 'category'],
    });

    if (!candidacy) {
      throw new NotFoundException(`Candidacy with ID ${id} not found`);
    }

    return candidacy;
  }

  async reviewCandidacy(
    candidacyId: string,
    reviewCandidacyDto: ReviewCandidacyDto,
    adminId: string,
  ): Promise<SportChampionCandidacy> {
    const candidacy = await this.candidacyRepository.findOne({
      where: { id: candidacyId },
      relations: ['user', 'category'],
    });

    if (!candidacy) {
      throw new NotFoundException(`Candidacy with ID ${candidacyId} not found`);
    }

    if (candidacy.status !== 'pending') {
      throw new BadRequestException('This candidacy has already been reviewed');
    }

    const admin = await this.usersRepository.findOne({ where: { id: adminId } });
    if (!admin) {
      throw new NotFoundException(`Admin with ID ${adminId} not found`);
    }

    // Update candidacy
    candidacy.status = reviewCandidacyDto.status;
    candidacy.adminNotes = reviewCandidacyDto.adminNotes ?? null;
    candidacy.reviewedAt = new Date();
    candidacy.reviewedBy = admin;

    await this.candidacyRepository.save(candidacy);

    // If approved, update user role and managed categories
    if (reviewCandidacyDto.status === 'approved') {
      const user = await this.usersRepository.findOne({
        where: { id: candidacy.user.id },
        relations: ['managedCategories'],
      });
      if (user) {
        user.role = 'sport_champion';
        if (!user.managedCategories) {
          user.managedCategories = [];
        }
        if (!user.managedCategories.some(c => c.id === candidacy.category.id)) {
          user.managedCategories.push(candidacy.category);
        }
        await this.usersRepository.save(user);
      }
    }

    return candidacy;
  }

  async getUserCandidacy(userId: string): Promise<SportChampionCandidacy | null> {
    return this.candidacyRepository.findOne({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      relations: ['user', 'reviewedBy', 'category'],
    });
  }

  async addManagedCategory(userId: string, categoryId: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['managedCategories'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const category = await this.categoriesRepository.findOne({ where: { id: categoryId } });
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    if (!user.managedCategories.some((c) => c.id === categoryId)) {
      user.managedCategories.push(category);
      // Automatically ensure role is sport_champion if adding a managed category
      if (user.role === 'user') {
        user.role = 'sport_champion';
      }
    }

    return this.usersRepository.save(user);
  }

  async removeManagedCategory(userId: string, categoryId: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['managedCategories'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    user.managedCategories = user.managedCategories.filter((c) => c.id !== categoryId);
    
    // Optional: if no more categories are managed, we could revert to 'user' role, 
    // but usually it's better to keep it manual or leave it as sport_champion.
    // Let's keep it manual for now.

    return this.usersRepository.save(user);
  }
}