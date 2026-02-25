import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Event } from '../../events/entities/event.entity';

@Entity('sites')
export class Site {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column()
  location: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToMany(() => User, (user) => user.sites)
  users: User[];

  @ManyToMany(() => Event, (event) => event.sites)
  events: Event[];

  @CreateDateColumn()
  createdAt: Date;
}
