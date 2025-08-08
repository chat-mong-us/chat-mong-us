import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Room } from './room.entity';
import { GamePlayer } from './game-player.entity';
import { Mission } from './mission.entity';
import { GameEvent } from './game-event.entity';

export enum GameStatus {
  PREPARING = 'preparing',
  IN_PROGRESS = 'in_progress',
  VOTING = 'voting',
  FINISHED = 'finished',
}

export enum GameResult {
  CITIZENS_WIN = 'citizens_win',
  IMPOSTORS_WIN = 'impostors_win',
  DRAW = 'draw',
}

@Entity('games')
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Room, (room) => room.games)
  @JoinColumn()
  room: Room;

  @Column()
  roomId: string;

  @Column({
    type: 'enum',
    enum: GameStatus,
    default: GameStatus.PREPARING,
  })
  status: GameStatus;

  @Column({ default: 2 })
  impostorCount: number;

  @Column({ default: 5 })
  missionCount: number;

  @Column({ default: 0 })
  completedMissions: number;

  @Column({ default: 300 }) // 5분
  timeLimit: number;

  @Column({ nullable: true })
  startedAt: Date;

  @Column({ nullable: true })
  endedAt: Date;

  @Column({
    type: 'enum',
    enum: GameResult,
    nullable: true,
  })
  result: GameResult;

  @OneToMany(() => GamePlayer, (player) => player.game)
  players: GamePlayer[];

  @OneToMany(() => Mission, (mission) => mission.game)
  missions: Mission[];

  @OneToMany(() => GameEvent, (event) => event.game)
  events: GameEvent[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}