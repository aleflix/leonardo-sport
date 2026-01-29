import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { Category } from '../categories/entities/category.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(createEventDto: CreateEventDto): Promise<Event> {
    const category = await this.categoriesRepository.findOne({
      where: { id: createEventDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${createEventDto.categoryId} not found`);
    }

    const event = this.eventsRepository.create({
      ...createEventDto,
      category,
    });

    return this.eventsRepository.save(event);
  }

  async findAll(): Promise<Event[]> {
    return this.eventsRepository.find({ relations: ['category', 'bookings'] });
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['category', 'bookings'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto): Promise<Event> {
    const event = await this.findOne(id);

    if (updateEventDto.categoryId) {
      const category = await this.categoriesRepository.findOne({
        where: { id: updateEventDto.categoryId },
      });

      if (!category) {
        throw new NotFoundException(`Category with ID ${updateEventDto.categoryId} not found`);
      }

      event.category = category;
    }

    Object.assign(event, updateEventDto);
    return this.eventsRepository.save(event);
  }

  async remove(id: string): Promise<void> {
    const event = await this.findOne(id);
    await this.eventsRepository.remove(event);
  }

  async getParticipants(id: string) {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['bookings', 'bookings.user', 'bookings.user.preferredCategories'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return {
      event: {
        id: event.id,
        title: event.title,
        dateTime: event.dateTime,
        maxParticipants: event.maxParticipants,
      },
      participants: event.bookings.map((booking) => ({
        bookingId: booking.id,
        userId: booking.user.id,
        email: booking.user.email,
        firstName: booking.user.firstName,
        lastName: booking.user.lastName,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        amount: booking.amount,
        createdAt: booking.createdAt,
      })),
    };
  }

  async closeEvent(id: string): Promise<Event> {
    const event = await this.findOne(id);
    event.status = 'closed';
    return this.eventsRepository.save(event);
  }

  async generateICS(id: string): Promise<string> {
    const event = await this.findOne(id);

    // Format date to ICS format (YYYYMMDDTHHmmss)
    const formatDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const startDate = new Date(event.dateTime);
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours default

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Sport Network Leonardo//Event Calendar//IT',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:event-${event.id}@sportnetwork.leonardo.com`,
      `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
      `LOCATION:${event.location}`,
      `STATUS:CONFIRMED`,
      `SEQUENCE:0`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    return icsContent;
  }
}
