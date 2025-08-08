import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Game } from './game.entity';

export enum VoteType {
  EMERGENCY = 'emergency', // 긴급회의
  REPORT = 'report', // 시체 신고
}

@Entity('votes')
export class Vote {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Game)
  @JoinColumn()
  game: Game;

  @Column()
  gameId: string;

  @Column({
    type: 'enum',
    enum: VoteType,
  })
  type: VoteType;

  @Column()
  initiatorId: string; // 투표를 시작한 플레이어

  @Column({ nullable: true })
  reportedBodyId: string; // 신고된 시체의 플레이어 ID (REPORT 타입일 때만)

  @Column('jsonb', { default: {} })
  votes: Record<string, string>; // { voterId: targetId } 형태

  @Column('jsonb', { default: [] })
  skipVoters: string[]; // 스킵 투표한 플레이어들

  @Column({ nullable: true })
  ejectedPlayerId: string; // 추방된 플레이어

  @Column({ default: false })
  wasImpostor: boolean; // 추방된 플레이어가 임포스터였는지

  @Column({ default: 60 }) // 투표 제한 시간 (초)
  timeLimit: number;

  @CreateDateColumn()
  startedAt: Date;

  @Column({ nullable: true })
  endedAt: Date;
}