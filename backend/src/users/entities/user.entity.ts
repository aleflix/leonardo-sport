import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity';
import { Category } from '../../categories/entities/category.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  employeeId: string; // Numero di matricola badge Leonardo

  @Column({ default: 'user' })
  role: string;

  @ManyToMany(() => Site, (site) => site.users)
  @JoinTable({
    name: 'user_sites',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'site_id', referencedColumnName: 'id' },
  })
  sites: Site[];

  @Column({ nullable: true })
  sede: string; // Keep legacy field for now or remove later if fully migrated

  @Column({ default: 'dipendente' })
  userType: string; // dipendente, somministrato, personale_esterno, tirocinante, consulente, accompagnatore

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  termsAcceptedAt: Date;

  @Column({ nullable: true })
  privacyAcceptedAt: Date;

  @Column({ nullable: true })
  waiverAcceptedAt: Date;

  @Column({ default: '1.0' })
  termsVersion: string;

  @ManyToMany(() => Category)
  @JoinTable({
    name: 'user_preferred_categories',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
  })
  preferredCategories: Category[];

  @ManyToMany(() => Category)
  @JoinTable({
    name: 'user_managed_categories',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
  })
  managedCategories: Category[];

  @OneToMany(() => Booking, (booking) => booking.user)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}