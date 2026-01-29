import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingsService } from './bookings.service';
import { Booking } from './entities/booking.entity';
import { Event } from '../events/entities/event.entity';
import { User } from '../users/entities/user.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('BookingsService', () => {
  let service: BookingsService;
  let bookingsRepository: Repository<Booking>;
  let eventsRepository: Repository<Event>;
  let usersRepository: Repository<User>;

  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    password: 'hashedpassword',
    firstName: 'Test',
    lastName: 'User',
    role: 'user',
  };

  const mockEvent = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    title: 'Test Event',
    maxParticipants: 20,
    bookings: [],
  };

  const mockBooking = {
    id: '123e4567-e89b-12d3-a456-426614174002',
    user: mockUser,
    event: mockEvent,
    paymentStatus: 'pending',
    amount: 10.0,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: getRepositoryToken(Booking),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Event),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    bookingsRepository = module.get<Repository<Booking>>(getRepositoryToken(Booking));
    eventsRepository = module.get<Repository<Event>>(getRepositoryToken(Event));
    usersRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a booking', async () => {
      const createBookingDto = {
        eventId: mockEvent.id,
        amount: 10.0,
      };

      jest.spyOn(eventsRepository, 'findOne').mockResolvedValue(mockEvent as any);
      jest.spyOn(usersRepository, 'findOne').mockResolvedValue(mockUser as any);
      jest.spyOn(bookingsRepository, 'create').mockReturnValue(mockBooking as any);
      jest.spyOn(bookingsRepository, 'save').mockResolvedValue(mockBooking as any);

      const result = await service.create(createBookingDto, mockUser.id);

      expect(result).toEqual(mockBooking);
    });

    it('should throw NotFoundException if event not found', async () => {
      const createBookingDto = {
        eventId: 'non-existent-id',
        amount: 10.0,
      };

      jest.spyOn(eventsRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(createBookingDto, mockUser.id)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if event is full', async () => {
      const fullEvent = {
        ...mockEvent,
        maxParticipants: 1,
        bookings: [mockBooking],
      };

      const createBookingDto = {
        eventId: fullEvent.id,
        amount: 10.0,
      };

      jest.spyOn(eventsRepository, 'findOne').mockResolvedValue(fullEvent as any);

      await expect(service.create(createBookingDto, mockUser.id)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of bookings', async () => {
      jest.spyOn(bookingsRepository, 'find').mockResolvedValue([mockBooking] as any);

      const result = await service.findAll();

      expect(result).toEqual([mockBooking]);
    });
  });

  describe('findByUser', () => {
    it('should return bookings for a specific user', async () => {
      jest.spyOn(bookingsRepository, 'find').mockResolvedValue([mockBooking] as any);

      const result = await service.findByUser(mockUser.id);

      expect(result).toEqual([mockBooking]);
    });
  });

  describe('findOne', () => {
    it('should return a single booking', async () => {
      jest.spyOn(bookingsRepository, 'findOne').mockResolvedValue(mockBooking as any);

      const result = await service.findOne(mockBooking.id);

      expect(result).toEqual(mockBooking);
    });

    it('should throw NotFoundException if booking not found', async () => {
      jest.spyOn(bookingsRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(NotFoundException);
    });
  });
});
