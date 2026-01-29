import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { Category } from '../categories/entities/category.entity';
import { SportChampionCandidacy } from './entities/sport-champion-candidacy.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Category, SportChampionCandidacy])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
