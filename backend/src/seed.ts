import { DataSource } from 'typeorm';
import { Category } from './categories/entities/category.entity';
import { Event } from './events/entities/event.entity';
import { User } from './users/entities/user.entity';
import { Booking } from './bookings/entities/booking.entity';
import { Guest } from './bookings/entities/guest.entity';
import { Site } from './sites/entities/site.entity';
import { EventPhoto } from './events/entities/event-photo.entity';
import { EventUpdate } from './events/entities/event-update.entity';
import { SportChampionCandidacy } from './users/entities/sport-champion-candidacy.entity';
import { SportNews } from './categories/entities/sport-news.entity';
import * as bcrypt from 'bcrypt';

const AppDataSource = new DataSource({
  type: 'sqlite',
  database: 'db.sqlite',
  entities: [
    Category,
    Event,
    User,
    Booking,
    Guest,
    Site,
    EventPhoto,
    EventUpdate,
    SportChampionCandidacy,
    SportNews,
  ],
  synchronize: true,
});

const categories = [
  {
    name: 'Trekking',
    description: 'Scopri le ultime notizie, le gallery fotografiche e i prossimi eventi',
    imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'Beach Volley',
    description: 'Scopri le ultime notizie, le gallery fotografiche e i prossimi eventi',
    imageUrl: 'https://images.unsplash.com/photo-1601512986351-9b0e01780eef?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'Padel',
    description: 'Scopri le ultime notizie, le gallery fotografiche e i prossimi eventi',
    imageUrl: 'https://images.unsplash.com/photo-1612534847738-b3af9bc31f0c?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'Calcetto',
    description: 'Scopri le ultime notizie, le gallery fotografiche e i prossimi eventi',
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'Running',
    description: 'Scopri le ultime notizie, le gallery fotografiche e i prossimi eventi',
    imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'Sci/Snowboard',
    description: 'Scopri le ultime notizie, le gallery fotografiche e i prossimi eventi',
    imageUrl: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&q=80&w=800',
  },
];

const sampleEvents = [
  {
    categoryName: 'Trekking',
    title: 'Trekking al Monte Rosa',
    description: 'Escursione guidata al Monte Rosa con pranzo al sacco. Livello medio, adatto a tutti.',
    dateTime: new Date('2026-03-15T09:00:00'),
    location: 'Gressoney-La-Trinité',
    price: 25.00,
    guestPrice: 25.00,
    maxParticipants: 20,
    cancellationDeadlineDays: 3,
    imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=800',
  },
  {
    categoryName: 'Beach Volley',
    title: 'Torneo Beach Volley Estate',
    description: 'Torneo di beach volley sulla spiaggia di Varazze. Squadre da 4 persone.',
    dateTime: new Date('2026-06-20T10:00:00'),
    location: 'Varazze Beach',
    price: 15.00,
    guestPrice: 15.00,
    maxParticipants: 32,
    cancellationDeadlineDays: 7,
    imageUrl: 'https://images.unsplash.com/photo-1601512986351-9b0e01780eef?auto=format&fit=crop&q=80&w=800',
  },
  {
    categoryName: 'Padel',
    title: 'Lezione di Padel per Principianti',
    description: 'Lezione di gruppo per imparare le basi del padel con istruttore certificato.',
    dateTime: new Date('2026-04-10T18:00:00'),
    location: 'Padel Club Cascina Costa',
    price: 20.00,
    guestPrice: 20.00,
    maxParticipants: 12,
    imageUrl: 'https://images.unsplash.com/photo-1612534847738-b3af9bc31f0c?auto=format&fit=crop&q=80&w=800',
  },
  {
    categoryName: 'Calcetto',
    title: 'Torneo Calcetto Aziendale',
    description: 'Torneo di calcetto tra i dipendenti Leonardo. Partite da 7vs7.',
    dateTime: new Date('2026-05-05T17:00:00'),
    location: 'Centro Sportivo Vergiate',
    price: 10.00,
    guestPrice: 10.00,
    maxParticipants: 28,
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=800',
  },
  {
    categoryName: 'Running',
    title: 'Corsa Mattutina al Parco',
    description: 'Corsa di gruppo di 5km nel parco del Ticino. Tutti i livelli benvenuti.',
    dateTime: new Date('2026-04-01T07:00:00'),
    location: 'Parco del Ticino, Sesto Calende',
    price: 0.00,
    guestPrice: 0.00,
    maxParticipants: 30,
    imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=800',
  },
  {
    categoryName: 'Sci/Snowboard',
    title: 'Giornata sulla Neve a Cervinia',
    description: 'Giornata sugli sci o snowboard a Cervinia. Trasporto in pullman incluso.',
    dateTime: new Date('2026-02-15T07:00:00'),
    location: 'Cervinia',
    price: 45.00,
    guestPrice: 45.00,
    maxParticipants: 40,
    imageUrl: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&q=80&w=800',
  },
];

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('✓ Database connection established');

    const categoryRepository = AppDataSource.getRepository(Category);
    const eventRepository = AppDataSource.getRepository(Event);
    const bookingRepository = AppDataSource.getRepository(Booking);
    const userRepository = AppDataSource.getRepository(User);
    const siteRepository = AppDataSource.getRepository(Site);

    // Clear existing data in correct order (respecting foreign keys)
    try {
      await AppDataSource.query('DELETE FROM guests');
      await AppDataSource.query('DELETE FROM bookings');
      await AppDataSource.query('DELETE FROM event_sites');
      await AppDataSource.query('DELETE FROM event_photos');
      await AppDataSource.query('DELETE FROM event_updates');
      await AppDataSource.query('DELETE FROM user_sites');
      await AppDataSource.query('DELETE FROM user_preferred_categories');
      await AppDataSource.query('DELETE FROM user_managed_categories');
      await AppDataSource.query('DELETE FROM users');
      await AppDataSource.query('DELETE FROM events');
      await AppDataSource.query('DELETE FROM categories');
      await AppDataSource.query('DELETE FROM sites');
    } catch (e) {
      console.log('Note: Some tables might not exist yet, skipping delete...');
    }
    console.log('✓ Cleared existing data');

    // Seed sites
    const sites = [
      { name: 'Cascina Costa', location: 'Samarate (VA)' },
      { name: 'Vergiate', location: 'Vergiate (VA)' },
      { name: 'Sesto Calende', location: 'Sesto Calende (VA)' },
      { name: 'Brindisi', location: 'Brindisi' },
      { name: 'Frosinone', location: 'Frosinone' },
      { name: 'Anagni', location: 'Anagni (FR)' },
    ];

    const createdSites: { [key: string]: Site } = {};
    for (const siteData of sites) {
      const site = siteRepository.create(siteData);
      const savedSite = await siteRepository.save(site);
      createdSites[savedSite.name] = savedSite;
      console.log(`✓ Created site: ${savedSite.name}`);
    }

    // Seed categories
    const createdCategories: { [key: string]: Category } = {};
    for (const categoryData of categories) {
      const category = categoryRepository.create(categoryData);
      const savedCategory = await categoryRepository.save(category);
      createdCategories[savedCategory.name] = savedCategory;
      console.log(`✓ Created category: ${savedCategory.name}`);
    }

    // Seed users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // 1. Admin (Sport Manager)
    const adminUser = userRepository.create({
      email: 'admin@leonardo.com',
      password: hashedPassword,
      firstName: 'Sport',
      lastName: 'Manager',
      employeeId: 'ADMIN001',
      role: 'admin',
      sede: 'Cascina Costa',
      sites: [createdSites['Cascina Costa'], createdSites['Vergiate']],
      preferredCategories: [],
    });
    await userRepository.save(adminUser);
    console.log('✓ Created admin (Sport Manager): admin@leonardo.com (password: password123)');

    // 2. Organizzatore (Sport Champion)
    const championUser = userRepository.create({
      email: 'champion@leonardo.com',
      password: hashedPassword,
      firstName: 'Sport',
      lastName: 'Champion',
      employeeId: 'CHAMP001',
      role: 'sport_champion',
      sede: 'Vergiate',
      sites: [createdSites['Vergiate']],
      preferredCategories: [createdCategories['Padel'], createdCategories['Trekking']],
    });
    await userRepository.save(championUser);
    console.log('✓ Created organizzatore (Sport Champion): champion@leonardo.com (password: password123)');

    // 3. Utente normale (Atleta)
    const normalUser = userRepository.create({
      email: 'atleta@leonardo.com',
      password: hashedPassword,
      firstName: 'Mario',
      lastName: 'Rossi',
      employeeId: 'ATLETA001',
      role: 'user',
      sede: 'Sesto Calende',
      sites: [createdSites['Sesto Calende']],
      preferredCategories: [createdCategories['Running']],
    });
    await userRepository.save(normalUser);
    console.log('✓ Created utente normale (Atleta): atleta@leonardo.com (password: password123)');

    // Seed sample events
    for (const eventData of sampleEvents) {
      const category = createdCategories[eventData.categoryName];
      if (category) {
        const event = eventRepository.create({
          title: eventData.title,
          description: eventData.description,
          dateTime: eventData.dateTime,
          location: eventData.location,
          price: eventData.price,
          guestPrice: eventData.guestPrice || eventData.price,
          maxParticipants: eventData.maxParticipants,
          category: category,
          status: 'active',
          imageUrl: eventData.imageUrl,
          sites: [createdSites['Cascina Costa']], // Default to one site for existing sample events
        });
        await eventRepository.save(event);
        console.log(`✓ Created event: ${event.title}`);
      }
    }

    console.log('\n🎉 Seeding completed successfully!');
    console.log(`\nCreated:`);
    console.log(`  - Admin/Sport Manager: admin@leonardo.com / password123`);
    console.log(`  - Organizzatore/Sport Champion: champion@leonardo.com / password123`);
    console.log(`  - Utente/Atleta: atleta@leonardo.com / password123`);
    console.log(`  - ${categories.length} categories`);
    console.log(`  - ${sampleEvents.length} sample events`);

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

seed();
