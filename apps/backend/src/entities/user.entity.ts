import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Room } from './room.entity';
import { ChatMessage } from './chat-message.entity';
import { GamePlayer } from './game-player.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  nickname: string;

  @Column({ nullable: true })
  sessionId: string;

  @Column({ default: false })
  isOnline: boolean;

  @Column({ nullable: true })
  socketId: string;

  // 현재 참여중인 방 (하나만 가능)
  @ManyToOne(() => Room, (room) => room.participants, { nullable: true })
  @JoinColumn()
  currentRoom: Room;

  // 내가 호스트인 방들 (과거 기록)
  @OneToMany(() => Room, (room) => room.host)
  hostedRooms: Room[];

  @OneToMany(() => ChatMessage, (message) => message.user)
  messages: ChatMessage[];

  // 게임 참여 기록
  @OneToMany(() => GamePlayer, (gamePlayer) => gamePlayer.user)
  gameParticipations: GamePlayer[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  lastActiveAt: Date;
}