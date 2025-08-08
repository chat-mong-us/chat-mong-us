import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Room } from './room.entity';

export enum MessageType {
  USER = 'user',
  SYSTEM = 'system',
  GAME_EVENT = 'game_event',
}

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Room, (room) => room.messages)
  @JoinColumn()
  room: Room;

  @Column()
  roomId: string;

  @ManyToOne(() => User, (user) => user.messages, { nullable: true })
  @JoinColumn()
  user: User;

  @Column({ nullable: true })
  userId: string;

  @Column({
    type: 'enum',
    enum: MessageType,
    default: MessageType.USER,
  })
  type: MessageType;

  @Column('text')
  content: string;

  @Column({ default: false })
  isCommand: boolean;

  @Column({ nullable: true })
  command: string; // /vote, /report 등

  @CreateDateColumn()
  createdAt: Date;
}