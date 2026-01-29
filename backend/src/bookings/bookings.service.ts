import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { Event } from '../events/entities/event.entity';
import { User } from '../users/entities/user.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createBookingDto: CreateBookingDto, userId: string): Promise<Booking> {
    const event = await this.eventsRepository.findOne({
      where: { id: createBookingDto.eventId },
      relations: ['bookings'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${createBookingDto.eventId} not found`);
    }

    // Check if event has reached max capacity
    if (event.bookings && event.bookings.length >= event.maxParticipants) {
      throw new BadRequestException('Event is fully booked');
    }

    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const booking = this.bookingsRepository.create({
      ...createBookingDto,
      event,
      user,
    });

    return this.bookingsRepository.save(booking);
  }

  async findAll(): Promise<Booking[]> {
    return this.bookingsRepository.find({ relations: ['event', 'user'] });
  }

  async findByUser(userId: string): Promise<Booking[]> {
    return this.bookingsRepository.find({
      where: { user: { id: userId } },
      relations: ['event', 'event.category'],
    });
  }

  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['event', 'user'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return booking;
  }

  async update(id: string, updateBookingDto: UpdateBookingDto): Promise<Booking> {
    const booking = await this.findOne(id);
    Object.assign(booking, updateBookingDto);
    return this.bookingsRepository.save(booking);
  }

  async remove(id: string): Promise<void> {
    const booking = await this.findOne(id);
    await this.bookingsRepository.remove(booking);
  }

  async cancel(id: string, userId: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['event', 'user'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found or not owned by user`);
    }

    if (booking.status === 'cancelled') {
      throw new BadRequestException('Booking is already cancelled');
    }

    // Placeholder payment refund logic
    if (booking.paymentStatus === 'completed') {
      // TODO: Integrate with Stripe for actual refund
      booking.paymentStatus = 'refunded';
    }

    booking.status = 'cancelled';
    return this.bookingsRepository.save(booking);
  }

  // Simulate payment confirmation (placeholder logic)
  async confirmPayment(id: string): Promise<Booking> {
    const booking = await this.findOne(id);

    if (booking.status === 'cancelled') {
      throw new BadRequestException('Cannot confirm payment for cancelled booking');
    }

    // Placeholder: simulate successful payment
    booking.paymentStatus = 'completed';
    booking.status = 'confirmed';

    return this.bookingsRepository.save(booking);
  }
}
