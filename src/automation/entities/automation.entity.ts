import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Activity } from '../../common/entities/activity.entity';

@Entity('automation')
export class Automation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 45 })
  action_type: string;

  @Column({ length: 45, nullable: true })
  parameters?: string;

  @Column({ length: 45, nullable: true })
  frequency?: string;

  @ManyToOne(() => Activity, { eager: true })
  @JoinColumn({ name: 'activity_id' })
  activity: Activity;

  @Column({ type: 'char', length: 36, unique: true })
  uuid: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
