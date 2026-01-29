import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventsService } from './events.service';
import { Event } from './entities/event.entity';
import { EventUpdate } from './entities/event-update.entity';
import { EventPhoto } from './entities/event-photo.entity';
import { Category } from '../categories/entities/category.entity';
import { User } from '../users/entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('EventsService', () => {
  let service: EventsService;
  let eventsRepository: Repository<Event>;
  let categoriesRepository: Repository<Category>;

  const mockEvent = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    title: 'Test Event',
    description: 'Test Description',
    dateTime: new Date('2025-12-31'),
    location: 'Test Location',
    price: 10.0,
    maxParticipants: 20,
    status: 'active',
    category: { id: 1, name: 'Test Category' },
  };

  const mockCategory = {
    id: 1,
    name: 'Test Category',
    description: 'Test Description',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        {
          provide: getRepositoryToken(Event),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Category),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(EventUpdate),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(EventPhoto),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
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

    service = module.get<EventsService>(EventsService);
    eventsRepository = module.get<Repository<Event>>(getRepositoryToken(Event));
    categoriesRepository = module.get<Repository<Category>>(getRepositoryToken(Category));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an event', async () => {
      const createEventDto = {
        title: 'Test Event',
        description: 'Test Description',
        dateTime: '2025-12-31',
        location: 'Test Location',
        price: 10.0,
        maxParticipants: 20,
        categoryId: 1,
      };

      jest.spyOn(categoriesRepository, 'findOne').mockResolvedValue(mockCategory as any);
      jest.spyOn(eventsRepository, 'create').mockReturnValue(mockEvent as any);
      jest.spyOn(eventsRepository, 'save').mockResolvedValue(mockEvent as any);

      const result = await service.create(createEventDto);

      expect(result).toEqual(mockEvent);
      expect(categoriesRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    });

    it('should throw NotFoundException if category not found', async () => {
      const createEventDto = {
        title: 'Test Event',
        description: 'Test Description',
        dateTime: '2025-12-31',
        location: 'Test Location',
        price: 10.0,
        maxParticipants: 20,
        categoryId: 999,
      };

      jest.spyOn(categoriesRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(createEventDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return an array of events', async () => {
      jest.spyOn(eventsRepository, 'find').mockResolvedValue([mockEvent] as any);

      const result = await service.findAll();

      expect(result).toEqual([mockEvent]);
      expect(eventsRepository.find).toHaveBeenCalledWith({ relations: ['category', 'bookings'] });
    });
  });

  describe('findOne', () => {
    it('should return a single event', async () => {
      jest.spyOn(eventsRepository, 'findOne').mockResolvedValue(mockEvent as any);

      const result = await service.findOne('123e4567-e89b-12d3-a456-426614174000');

      expect(result).toEqual(mockEvent);
    });

    it('should throw NotFoundException if event not found', async () => {
      jest.spyOn(eventsRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(NotFoundException);
    });
  });
});
