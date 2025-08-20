import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatService } from './chat.service';
import { ChatMessage } from '../../entities/chat-message.entity';
import { Room } from '../../entities/room.entity';
import { User } from '../../entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatMessage, Room, User]),
  ],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}