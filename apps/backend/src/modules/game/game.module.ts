import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameService } from './game.service';
import { GameController } from './game.controller';
import { Game } from '../../entities/game.entity';
import { GamePlayer } from '../../entities/game-player.entity';
import { Room } from '../../entities/room.entity';
import { User } from '../../entities/user.entity';
import { AuthModule } from '../auth/auth.module';
import { RoomModule } from '../room/room.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Game, GamePlayer, Room, User]),
    AuthModule,
    RoomModule,
  ],
  controllers: [GameController],
  providers: [GameService],
  exports: [GameService],
})
export class GameModule {}