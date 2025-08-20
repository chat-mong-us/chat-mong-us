import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatMessage, MessageType } from '../../entities/chat-message.entity';
import { Room } from '../../entities/room.entity';
import { User } from '../../entities/user.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage)
    private chatRepository: Repository<ChatMessage>,
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createMessage(
    userId: string,
    roomId: string,
    content: string,
    type: MessageType = MessageType.USER,
  ): Promise<ChatMessage> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const room = await this.roomRepository.findOne({ where: { id: roomId } });

    if (!user || !room) {
      throw new Error('사용자 또는 방을 찾을 수 없습니다.');
    }

    const message = this.chatRepository.create({
      user,
      room,
      content,
      type,
    });

    return this.chatRepository.save(message);
  }

  async createSystemMessage(roomId: string, content: string): Promise<ChatMessage> {
    const room = await this.roomRepository.findOne({ where: { id: roomId } });

    if (!room) {
      throw new Error('방을 찾을 수 없습니다.');
    }

    const message = this.chatRepository.create({
      room,
      content,
      type: MessageType.SYSTEM,
    });

    return this.chatRepository.save(message);
  }

  async getRoomMessages(roomId: string, limit: number = 50): Promise<ChatMessage[]> {
    return this.chatRepository.find({
      where: { room: { id: roomId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getRecentMessages(roomId: string, afterDate: Date): Promise<ChatMessage[]> {
    return this.chatRepository
      .createQueryBuilder('message')
      .leftJoinAndSelect('message.user', 'user')
      .where('message.roomId = :roomId', { roomId })
      .andWhere('message.createdAt > :afterDate', { afterDate })
      .orderBy('message.createdAt', 'ASC')
      .getMany();
  }
}
