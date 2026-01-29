import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Category } from '../categories/entities/category.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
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
}