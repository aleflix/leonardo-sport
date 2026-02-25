import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { EventsModule } from './events/events.module';
import { BookingsModule } from './bookings/bookings.module';
import { CategoriesModule } from './categories/categories.module';
import { PaymentsModule } from './payments/payments.module';
import { SitesModule } from './sites/sites.module';
import { UploadsModule } from './uploads/uploads.module';
import { User } from './users/entities/user.entity';
import { Event } from './events/entities/event.entity';
import { EventUpdate } from './events/entities/event-update.entity';
import { EventPhoto } from './events/entities/event-photo.entity';
import { Booking } from './bookings/entities/booking.entity';
import { Guest } from './bookings/entities/guest.entity';
import { Category } from './categories/entities/category.entity';
import { SportNews } from './categories/entities/sport-news.entity';
import { Site } from './sites/entities/site.entity';
import { SportChampionCandidacy } from './users/entities/sport-champion-candidacy.entity';

@Module({
  imports: [
    ConfigModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [
        User, 
        Event, 
        EventUpdate, 
        EventPhoto, 
        Booking, 
        Guest, 
        Category, 
        SportNews, 
        Site, 
        SportChampionCandidacy
      ],
      synchronize: true,
    }),
    AuthModule,
    UsersModule,
    EventsModule,
    BookingsModule,
    CategoriesModule,
    PaymentsModule,
    SitesModule,
    UploadsModule,
  ],
})
export class AppModule {}