import { Module } from '@nestjs/common';
import { GameGateway } from './game.gateway';
import { AuthModule } from '../modules/auth/auth.module';
import { RoomModule } from '../modules/room/room.module';
import { ChatModule } from '../modules/chat/chat.module';
import { GameModule } from '../modules/game/game.module';

@Module({
  imports: [AuthModule, RoomModule, ChatModule, GameModule],
  providers: [GameGateway],
  exports: [GameGateway],
})
export class GatewayModule {}