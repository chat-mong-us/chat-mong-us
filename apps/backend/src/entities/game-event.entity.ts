import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Game } from './game.entity';

export enum EventType {
  GAME_STARTED = 'game_started',
  GAME_ENDED = 'game_ended',
  PLAYER_MOVED = 'player_moved',
  MISSION_COMPLETED = 'mission_completed',
  PLAYER_KILLED = 'player_killed',
  BODY_REPORTED = 'body_reported',
  EMERGENCY_MEETING = 'emergency_meeting',
  VOTING_STARTED = 'voting_started',
  VOTING_ENDED = 'voting_ended',
  PLAYER_VOTED = 'player_voted',
  PLAYER_EJECTED = 'player_ejected',
  PLAYER_DISCONNECTED = 'player_disconnected',
  PLAYER_RECONNECTED = 'player_reconnected',
}

@Entity('game_events')
export class GameEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Game, (game) => game.events)
  @JoinColumn()
  game: Game;

  @Column()
  gameId: string;

  @Column({
    type: 'enum',
    enum: EventType,
  })
  type: EventType;

  @Column({ nullable: true })
  playerId: string; // 이벤트를 발생시킨 플레이어

  @Column({ nullable: true })
  targetId: string; // 대상 플레이어 (킬, 투표 등)

  @Column('jsonb', { nullable: true })
  metadata: any; // 추가 데이터 (위치, 미션 정보 등)

  @CreateDateColumn()
  createdAt: Date;
}