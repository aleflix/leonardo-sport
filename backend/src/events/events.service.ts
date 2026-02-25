import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { Category } from '../categories/entities/category.entity';
import { EventUpdate } from './entities/event-update.entity';
import { EventPhoto } from './entities/event-photo.entity';
import { User } from '../users/entities/user.entity';
import { Site } from '../sites/entities/site.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateEventUpdateDto } from './dto/create-event-update.dto';
import { CreateEventPhotoDto } from './dto/create-event-photo.dto';
import { In } from 'typeorm';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(EventUpdate)
    private eventUpdatesRepository: Repository<EventUpdate>,
    @InjectRepository(EventPhoto)
    private eventPhotosRepository: Repository<EventPhoto>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Site)
    private sitesRepository: Repository<Site>,
  ) {}

  async create(createEventDto: CreateEventDto): Promise<Event> {
    const { siteIds, ...eventData } = createEventDto;

    const category = await this.categoriesRepository.findOne({
      where: { id: createEventDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${createEventDto.categoryId} not found`);
    }

    let sites: Site[] = [];
    if (siteIds && siteIds.length > 0) {
      sites = await this.sitesRepository.findBy({ id: In(siteIds) });
    }

    const event = this.eventsRepository.create({
      ...eventData,
      category,
      sites,
    });

    return this.eventsRepository.save(event);
  }

  async findAll(categoryId?: number, siteIds?: number[]): Promise<Event[]> {
    const query = this.eventsRepository.createQueryBuilder('event')
      .leftJoinAndSelect('event.category', 'category')
      .leftJoinAndSelect('event.sites', 'sites')
      .leftJoinAndSelect('event.bookings', 'bookings')
      .leftJoinAndSelect('bookings.user', 'user');

    if (categoryId) {
      query.andWhere('category.id = :categoryId', { categoryId });
    }

    if (siteIds && siteIds.length > 0) {
      // Use WHERE EXISTS to filter accurately by sites
      query.andWhere(qb => {
        const subQuery = qb.subQuery()
          .select('1')
          .from('event_sites', 'es')
          .where('es.event_id = event.id')
          .andWhere('es.site_id IN (:...siteIds)')
          .getQuery();
        return 'EXISTS ' + subQuery;
      }).setParameter('siteIds', siteIds);
    } else if (siteIds) {
      // User is logged in but has no sites assigned, or empty list
      query.andWhere('1 = 0');
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.eventsRepository.findOne({
      where: { id: id as any },
      relations: ['category', 'sites', 'bookings', 'bookings.user'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto): Promise<Event> {
    const { siteIds, categoryId, ...eventData } = updateEventDto;
    const event = await this.findOne(id);

    if (categoryId !== undefined && categoryId !== null) {
      const category = await this.categoriesRepository.findOne({
        where: { id: categoryId },
      });

      if (!category) {
        throw new NotFoundException(`Category with ID ${categoryId} not found`);
      }

      event.category = category;
    }

    // Rimuoviamo eventuali proprietà 'sites' o 'category' da eventData per evitare sovrascritture accidentali
    delete (eventData as any).sites;
    delete (eventData as any).category;

    Object.assign(event, eventData);

    if (siteIds !== undefined && siteIds !== null) {
      if (siteIds.length > 0) {
        event.sites = await this.sitesRepository.findBy({ id: In(siteIds) });
      } else {
        event.sites = [];
      }
    }

    return this.eventsRepository.save(event);
  }

  async remove(id: string): Promise<void> {
    const event = await this.findOne(id);
    await this.eventsRepository.remove(event);
  }

  async getParticipants(id: string) {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['bookings', 'bookings.user', 'bookings.guests'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    const participants: any[] = [];
    for (const booking of event.bookings) {
      // Only confirmed/paid bookings are considered registered
      if (booking.status !== 'confirmed' && booking.paymentStatus !== 'completed') continue;

      // Add main user
      participants.push({
        bookingId: booking.id,
        userId: booking.user.id,
        email: booking.user.email,
        firstName: booking.user.firstName,
        lastName: booking.user.lastName,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        amount: booking.amount,
        createdAt: booking.createdAt,
        isGuest: false,
        customFieldAnswers: booking.customFieldAnswers
      });

      // Add guests
      if (booking.guests && booking.guests.length > 0) {
        for (const guest of booking.guests) {
          participants.push({
            bookingId: `${booking.id}-guest-${guest.id}`,
            userId: null,
            email: `Ospite di ${booking.user.firstName} ${booking.user.lastName}`,
            firstName: guest.firstName,
            lastName: `${guest.lastName} (Ospite)`,
            status: booking.status,
            paymentStatus: booking.paymentStatus,
            amount: 0,
            createdAt: booking.createdAt,
            isGuest: true,
            customFieldAnswers: booking.customFieldAnswers
          });
        }
      }
    }

    return {
      event: {
        id: event.id,
        title: event.title,
        dateTime: event.dateTime,
        maxParticipants: event.maxParticipants,
      },
      participants,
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

  // Event Updates (Sport Champion functionality)
  async createEventUpdate(createEventUpdateDto: CreateEventUpdateDto, userId: string): Promise<EventUpdate> {
    const event = await this.findOne(createEventUpdateDto.eventId);
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Only sport champions and admins can create event updates
    if (user.role !== 'sport_champion' && user.role !== 'admin') {
      throw new ForbiddenException('Only Sport Champions and admins can create event updates');
    }

    const eventUpdate = this.eventUpdatesRepository.create({
      event,
      author: user,
      content: createEventUpdateDto.content,
    });

    return this.eventUpdatesRepository.save(eventUpdate);
  }

  async getEventUpdates(eventId: string): Promise<EventUpdate[]> {
    await this.findOne(eventId); // Verify event exists

    return this.eventUpdatesRepository.find({
      where: { event: { id: eventId } },
      relations: ['author'],
      order: { createdAt: 'DESC' },
    });
  }

  // Event Photos (Sport Champion functionality)
  async createEventPhoto(createEventPhotoDto: CreateEventPhotoDto, userId: string): Promise<EventPhoto> {
    const event = await this.findOne(createEventPhotoDto.eventId);
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Only sport champions and admins can upload photos
    if (user.role !== 'sport_champion' && user.role !== 'admin') {
      throw new ForbiddenException('Only Sport Champions and admins can upload event photos');
    }

    const eventPhoto = this.eventPhotosRepository.create({
      event,
      uploadedBy: user,
      imageUrl: createEventPhotoDto.imageUrl,
      description: createEventPhotoDto.description,
    });

    return this.eventPhotosRepository.save(eventPhoto);
  }

  async getEventPhotos(eventId: string): Promise<EventPhoto[]> {
    await this.findOne(eventId); // Verify event exists

    return this.eventPhotosRepository.find({
      where: { event: { id: eventId } },
      relations: ['uploadedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async deleteEventPhoto(photoId: string, userId: string): Promise<void> {
    const photo = await this.eventPhotosRepository.findOne({
      where: { id: photoId },
      relations: ['uploadedBy'],
    });

    if (!photo) {
      throw new NotFoundException(`Photo with ID ${photoId} not found`);
    }

    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Only the uploader or admin can delete
    if (photo.uploadedBy.id !== userId && user.role !== 'admin') {
      throw new ForbiddenException('You can only delete your own photos');
    }

    await this.eventPhotosRepository.remove(photo);
  }

  async findOneWithUpdatesAndPhotos(id: string): Promise<Event> {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['category', 'bookings'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return event;
  }
}
