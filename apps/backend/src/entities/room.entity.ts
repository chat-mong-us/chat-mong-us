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
import { User } from './user.entity';
import { Game } from './game.entity';
import { ChatMessage } from './chat-message.entity';

export enum RoomStatus {
  WAITING = 'waiting',
  PLAYING = 'playing',
  FINISHED = 'finished',
}

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  inviteCode: string;

  @Column({ default: 10 })
  maxPlayers: number;

  @Column({ nullable: true })
  password: string;

  @Column({ default: false })
  isPrivate: boolean;

  @Column({
    type: 'enum',
    enum: RoomStatus,
    default: RoomStatus.WAITING,
  })
  status: RoomStatus;

  @ManyToOne(() => User, (user) => user.hostedRooms)
  @JoinColumn()
  host: User;

  @Column()
  hostId: string;

  // 현재 방에 있는 참가자들
  @OneToMany(() => User, (user) => user.currentRoom)
  participants: User[];

  // 이 방에서 진행된 게임들
  @OneToMany(() => Game, (game) => game.room)
  games: Game[];

  @OneToMany(() => ChatMessage, (message) => message.room)
  messages: ChatMessage[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  closedAt: Date;
}