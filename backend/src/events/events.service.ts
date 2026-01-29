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
}
