import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { EventsModule } from './events/events.module';
import { BookingsModule } from './bookings/bookings.module';
import { CategoriesModule } from './categories/categories.module';
import { PaymentsModule } from './payments/payments.module';
import { User } from './users/entities/user.entity';
import { Event } from './events/entities/event.entity';
import { EventUpdate } from './events/entities/event-update.entity';
import { EventPhoto } from './events/entities/event-photo.entity';
import { Booking } from './bookings/entities/booking.entity';
import { Category } from './categories/entities/category.entity';
import { SportChampionCandidacy } from './users/entities/sport-champion-candidacy.entity';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [User, Event, EventUpdate, EventPhoto, Booking, Category, SportChampionCandidacy],
      synchronize: true,
    }),
    AuthModule,
    UsersModule,
    EventsModule,
    BookingsModule,
    CategoriesModule,
    PaymentsModule,
  ],
})
export class AppModule {}