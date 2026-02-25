import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Event } from '../../events/entities/event.entity';
import { Guest } from './guest.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @ManyToOne(() => Event)
  event: Event;

  @OneToMany(() => Guest, (guest) => guest.booking, { cascade: true })
  guests: Guest[];

  @Column({ default: 'pending' })
  status: string; // pending, confirmed, cancelled

  @Column({ default: 'pending' })
  paymentStatus: string; // pending, completed, refunded

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column({ nullable: true })
  stripePaymentIntentId: string;

  @Column({ type: 'simple-json', nullable: true })
  customFieldAnswers: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}