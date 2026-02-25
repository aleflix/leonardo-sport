import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { Booking } from '../../bookings/entities/booking.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'datetime' })
  dateTime: Date;

  @Column()
  location: string;

  @ManyToMany(() => Site, (site) => site.events)
  @JoinTable({
    name: 'event_sites',
    joinColumn: { name: 'event_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'site_id', referencedColumnName: 'id' },
  })
  sites: Site[];

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  guestPrice: number;

  @Column({ default: 0 })
  maxParticipants: number;

  @Column({ default: 0 })
  cancellationDeadlineDays: number;

  @Column({ default: 'active' })
  status: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ type: 'simple-json', nullable: true })
  customFields: {
    id: string;
    label: string;
    type: 'text' | 'select' | 'number' | 'date';
    options?: string[];
    required: boolean;
    guideUrl?: string;
  }[];

  @ManyToOne(() => Category, (category) => category.events)
  category: Category;

  @OneToMany(() => Booking, (booking) => booking.event)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}