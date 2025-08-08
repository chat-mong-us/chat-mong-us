import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Game } from './game.entity';
import { GameLocation } from './game-player.entity';

export enum MissionType {
  WIRING = 'wiring',
  DOWNLOAD = 'download',
  UPLOAD = 'upload',
  SCAN = 'scan',
  FUEL = 'fuel',
  CALIBRATE = 'calibrate',
  CHART_COURSE = 'chart_course',
  STABILIZE = 'stabilize',
  CLEAN_FILTER = 'clean_filter',
  EMPTY_GARBAGE = 'empty_garbage',
  START_REACTOR = 'start_reactor',
  UNLOCK_MANIFOLDS = 'unlock_manifolds',
  PRIME_SHIELDS = 'prime_shields',
  CLEAR_ASTEROIDS = 'clear_asteroids',
  ALIGN_ENGINE = 'align_engine',
  DIVERT_POWER = 'divert_power',
  FIX_WIRING = 'fix_wiring',
  SUBMIT_SCAN = 'submit_scan',
  SWIPE_CARD = 'swipe_card',
  INSPECT_SAMPLE = 'inspect_sample',
}

@Entity('missions')
export class Mission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Game, (game) => game.missions)
  @JoinColumn()
  game: Game;

  @Column()
  gameId: string;

  @Column({
    type: 'enum',
    enum: MissionType,
  })
  type: MissionType;

  @Column({
    type: 'enum',
    enum: GameLocation,
  })
  location: GameLocation;

  @Column({ default: 10 }) // 미션 완료 시간 (초)
  duration: number;

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ nullable: true })
  completedBy: string; // userId

  @Column({ nullable: true })
  completedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}