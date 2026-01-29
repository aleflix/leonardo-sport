import { DataSource } from 'typeorm';
import { Category } from './categories/entities/category.entity';
import { Event } from './events/entities/event.entity';
import { User } from './users/entities/user.entity';
import { Booking } from './bookings/entities/booking.entity';
import * as bcrypt from 'bcrypt';

const AppDataSource = new DataSource({
  type: 'sqlite',
  database: 'db.sqlite',
  entities: [Category, Event, User, Booking],
  synchronize: true,
});

const categories = [
  {
    name: 'Trekking',
    description: 'Escursioni in montagna e passeggiate nella natura',
  },
  {
    name: 'Beach Volley',
    description: 'Pallavolo sulla spiaggia',
  },
  {
    name: 'Padel',
    description: 'Sport di racchetta simile al tennis',
  },
  {
    name: 'Calcetto',
    description: 'Calcio a 5 o a 7',
  },
  {
    name: 'Running',
    description: 'Corsa e jogging',
  },
  {
    name: 'Sci/Snowboard',
    description: 'Sport invernali sulla neve',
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
    maxParticipants: 20,
    imageUrl: null,
  },
  {
    categoryName: 'Beach Volley',
    title: 'Torneo Beach Volley Estate',
    description: 'Torneo di beach volley sulla spiaggia di Varazze. Squadre da 4 persone.',
    dateTime: new Date('2026-06-20T10:00:00'),
    location: 'Varazze Beach',
    price: 15.00,
    maxParticipants: 32,
    imageUrl: null,
  },
  {
    categoryName: 'Padel',
    title: 'Lezione di Padel per Principianti',
    description: 'Lezione di gruppo per imparare le basi del padel con istruttore certificato.',
    dateTime: new Date('2026-04-10T18:00:00'),
    location: 'Padel Club Cascina Costa',
    price: 20.00,
    maxParticipants: 12,
    imageUrl: null,
  },
  {
    categoryName: 'Calcetto',
    title: 'Torneo Calcetto Aziendale',
    description: 'Torneo di calcetto tra i dipendenti Leonardo. Partite da 7vs7.',
    dateTime: new Date('2026-05-05T17:00:00'),
    location: 'Centro Sportivo Vergiate',
    price: 10.00,
    maxParticipants: 28,
    imageUrl: null,
  },
  {
    categoryName: 'Running',
    title: 'Corsa Mattutina al Parco',
    description: 'Corsa di gruppo di 5km nel parco del Ticino. Tutti i livelli benvenuti.',
    dateTime: new Date('2026-04-01T07:00:00'),
    location: 'Parco del Ticino, Sesto Calende',
    price: 0.00,
    maxParticipants: 30,
    imageUrl: null,
  },
  {
    categoryName: 'Sci/Snowboard',
    title: 'Giornata sulla Neve a Cervinia',
    description: 'Giornata sugli sci o snowboard a Cervinia. Trasporto in pullman incluso.',
    dateTime: new Date('2026-02-15T07:00:00'),
    location: 'Cervinia',
    price: 45.00,
    maxParticipants: 40,
    imageUrl: null,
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

    // Clear existing data in correct order (respecting foreign keys)
    await bookingRepository.clear();
    await eventRepository.clear();
    await categoryRepository.clear();
    await userRepository.query('DELETE FROM user_preferred_categories');
    await userRepository.clear();
    console.log('✓ Cleared existing data');

    // Seed categories
    const createdCategories: { [key: string]: Category } = {};
    for (const categoryData of categories) {
      const category = categoryRepository.create(categoryData);
      const savedCategory = await categoryRepository.save(category);
      createdCategories[savedCategory.name] = savedCategory;
      console.log(`✓ Created category: ${savedCategory.name}`);
    }

    // Seed test user with preferred categories and sede
    const hashedPassword = await bcrypt.hash('password123', 10);
    const testUser = userRepository.create({
      email: 'mario.rossi@leonardo.com',
      password: hashedPassword,
      firstName: 'Mario',
      lastName: 'Rossi',
      role: 'user',
      sede: 'Cascina Costa',
      preferredCategories: [
        createdCategories['Running'],
        createdCategories['Padel'],
        createdCategories['Trekking'],
      ],
    });
    await userRepository.save(testUser);
    console.log('✓ Created test user: mario.rossi@leonardo.com (password: password123)');

    // Seed admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = userRepository.create({
      email: 'admin@leonardo.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'Leonardo',
      role: 'admin',
      sede: 'Cascina Costa',
      preferredCategories: [],
    });
    await userRepository.save(adminUser);
    console.log('✓ Created admin user: admin@leonardo.com (password: admin123)');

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
          maxParticipants: eventData.maxParticipants,
          category: category,
          status: 'active',
        });
        await eventRepository.save(event);
        console.log(`✓ Created event: ${event.title}`);
      }
    }

    console.log('\n🎉 Seeding completed successfully!');
    console.log(`\nCreated:`);
    console.log(`  - 1 test user (mario.rossi@leonardo.com / password123)`);
    console.log(`  - 1 admin user (admin@leonardo.com / admin123)`);
    console.log(`  - ${categories.length} categories`);
    console.log(`  - ${sampleEvents.length} sample events`);

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

seed();
