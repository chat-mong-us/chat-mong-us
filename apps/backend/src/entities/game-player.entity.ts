import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Game } from './game.entity';

export enum PlayerRole {
  CITIZEN = 'citizen',
  IMPOSTOR = 'impostor',
}

export enum PlayerStatus {
  ALIVE = 'alive',
  DEAD = 'dead',
  DISCONNECTED = 'disconnected',
}

export enum GameLocation {
  CAFETERIA = 'cafeteria',
  REACTOR = 'reactor',
  UPPER_ENGINE = 'upper_engine',
  LOWER_ENGINE = 'lower_engine',
  SECURITY = 'security',
  MEDBAY = 'medbay',
  ELECTRICAL = 'electrical',
  STORAGE = 'storage',
  ADMIN = 'admin',
  COMMUNICATIONS = 'communications',
  SHIELDS = 'shields',
  NAVIGATION = 'navigation',
  WEAPONS = 'weapons',
  O2 = 'o2',
}

@Entity('game_players')
export class GamePlayer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Game, (game) => game.players)
  @JoinColumn()
  game: Game;

  @Column()
  gameId: string;

  @ManyToOne(() => User, (user) => user.gameParticipations)
  @JoinColumn()
  user: User;

  @Column()
  userId: string;

  @Column({
    type: 'enum',
    enum: PlayerRole,
  })
  role: PlayerRole;

  @Column({
    type: 'enum',
    enum: PlayerStatus,
    default: PlayerStatus.ALIVE,
  })
  status: PlayerStatus;

  @Column({
    type: 'enum',
    enum: GameLocation,
    default: GameLocation.CAFETERIA,
  })
  currentLocation: GameLocation;

  @Column({ default: false })
  isReady: boolean;

  @Column({ default: 0 })
  completedMissions: number;

  @Column({ nullable: true })
  killedBy: string; // userId of killer

  @Column({ nullable: true })
  killedAt: Date;

  @Column({ nullable: true })
  lastMoveAt: Date;

  @Column({ default: 0 })
  votesReceived: number;

  @Column({ nullable: true })
  votedFor: string; // userId of voted player

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}