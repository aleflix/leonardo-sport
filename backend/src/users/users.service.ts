import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Category } from '../categories/entities/category.entity';
import { SportChampionCandidacy } from './entities/sport-champion-candidacy.entity';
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

    const user = this.usersRepository.create({
      email: createUserDto.email,
      password: hashedPassword,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      role: createUserDto.role,
      sede: createUserDto.sede,
      preferredCategories,
    });

    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['preferredCategories'] });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['preferredCategories'],
    });
  }

  async findOne(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['preferredCategories'],
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOne({ where: { id }, relations: ['preferredCategories'] });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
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

    // Update other fields
    Object.assign(user, {
      email: updateUserDto.email ?? user.email,
      firstName: updateUserDto.firstName ?? user.firstName,
      lastName: updateUserDto.lastName ?? user.lastName,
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
      relations: ['preferredCategories', 'bookings', 'bookings.event', 'bookings.event.category'],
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

    // Check if user already has a pending candidacy
    const existingCandidacy = await this.candidacyRepository.findOne({
      where: { user: { id: userId }, status: 'pending' },
    });

    if (existingCandidacy) {
      throw new BadRequestException('You already have a pending candidacy application');
    }

    // Check if user is already a sport champion
    if (user.role === 'sport_champion') {
      throw new BadRequestException('You are already a Sport Champion');
    }

    const candidacy = this.candidacyRepository.create({
      user,
      motivation: createCandidacyDto.motivation,
      status: 'pending',
    });

    return this.candidacyRepository.save(candidacy);
  }

  async getAllCandidacies(): Promise<SportChampionCandidacy[]> {
    return this.candidacyRepository.find({
      relations: ['user', 'reviewedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async getCandidacy(id: string): Promise<SportChampionCandidacy> {
    const candidacy = await this.candidacyRepository.findOne({
      where: { id },
      relations: ['user', 'reviewedBy'],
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
      relations: ['user'],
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

    // If approved, update user role
    if (reviewCandidacyDto.status === 'approved') {
      candidacy.user.role = 'sport_champion';
      await this.usersRepository.save(candidacy.user);
    }

    return candidacy;
  }

  async getUserCandidacy(userId: string): Promise<SportChampionCandidacy | null> {
    return this.candidacyRepository.findOne({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      relations: ['user', 'reviewedBy'],
    });
  }
}