import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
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
      relations: ['bookings', 'bookings.guests'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${createBookingDto.eventId} not found`);
    }

    // Check if event has reached max capacity (only count confirmed/paid bookings + guests)
    const confirmedBookings = event.bookings ? event.bookings.filter(b => b.status === 'confirmed' || b.paymentStatus === 'completed') : [];
    const totalParticipants = confirmedBookings.reduce((sum, b) => sum + 1 + (b.guests ? b.guests.length : 0), 0);
    
    const requestedSpots = 1 + (createBookingDto.guestFirstName && createBookingDto.guestLastName ? 1 : 0);

    if (totalParticipants + requestedSpots > event.maxParticipants) {
      throw new BadRequestException('L\'evento ha raggiunto la capacità massima di iscritti confermati');
    }

    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Check if user already has an active booking for this event
    const existingBooking = await this.bookingsRepository.findOne({
      where: {
        user: { id: userId },
        event: { id: createBookingDto.eventId },
        status: In(['pending', 'confirmed']),
      },
    });

    if (existingBooking) {
      throw new BadRequestException('Sei già iscritto a questo evento');
    }

    const { guestFirstName, guestLastName, ...bookingData } = createBookingDto;

    // Calculate correct amount on backend
    const basePrice = Number(event.price);
    const guestPrice = Number(event.guestPrice);
    const calculatedAmount = basePrice + (guestFirstName && guestLastName ? guestPrice : 0);

    const booking = this.bookingsRepository.create({
      ...bookingData,
      amount: calculatedAmount, // Override client-side amount for security
      event,
      user,
    });

    if (guestFirstName && guestLastName) {
      booking.guests = [
        {
          firstName: guestFirstName,
          lastName: guestLastName,
        } as any,
      ];
    }

    return this.bookingsRepository.save(booking);
  }

  async findAll(): Promise<Booking[]> {
    return this.bookingsRepository.find({ relations: ['event', 'user', 'guests'] });
  }

  async findByUser(userId: string): Promise<Booking[]> {
    return this.bookingsRepository.find({
      where: { user: { id: userId } },
      relations: ['event', 'event.category', 'guests'],
    });
  }

  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['event', 'user', 'guests'],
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

    // Check cancellation deadline for base users (only for confirmed/paid bookings)
    if (booking.user.role === 'user' && (booking.status === 'confirmed' || booking.paymentStatus === 'completed')) {
      const eventDate = new Date(booking.event.dateTime);
      const now = new Date();
      const deadlineDays = booking.event.cancellationDeadlineDays || 0;
      
      const deadlineDate = new Date(eventDate);
      deadlineDate.setDate(deadlineDate.getDate() - deadlineDays);

      if (now > deadlineDate) {
        throw new BadRequestException(
          `Non è più possibile cancellare questa prenotazione. Il termine massimo era ${deadlineDays} giorni prima dell'evento.`,
        );
      }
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
