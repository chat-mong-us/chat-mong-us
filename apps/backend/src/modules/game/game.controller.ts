import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { GameService } from './game.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GameLocation } from '../../entities/game-player.entity';

@Controller('api/games')
@UseGuards(JwtAuthGuard)
export class GameController {
  constructor(private gameService: GameService) {}

  @Get(':roomId/state')
  async getGameState(@Param('roomId') roomId: string) {
    const state = await this.gameService.getGameState(roomId);
    return {
      success: true,
      data: state,
    };
  }

  @Post(':roomId/start')
  async startGame(@Param('roomId') roomId: string) {
    const game = await this.gameService.createGame(roomId);
    return {
      success: true,
      data: {
        gameId: game.id,
        status: game.status,
      },
    };
  }

  @Get(':gameId/role')
  async getPlayerRole(@Req() req: any, @Param('gameId') gameId: string) {
    const role = await this.gameService.getPlayerRole(gameId, req.user.id);
    return {
      success: true,
      data: { role },
    };
  }

  @Post(':gameId/move')
  async movePlayer(
    @Req() req: any,
    @Param('gameId') gameId: string,
    @Body('location') location: GameLocation,
  ) {
    await this.gameService.updatePlayerLocation(gameId, req.user.id, location);
    return {
      success: true,
      message: '위치가 업데이트되었습니다.',
    };
  }

  @Post(':gameId/kill')
  async killPlayer(
    @Req() req: any,
    @Param('gameId') gameId: string,
    @Body('targetId') targetId: string,
  ) {
    await this.gameService.killPlayer(gameId, req.user.id, targetId);
    return {
      success: true,
      message: '플레이어를 제거했습니다.',
    };
  }

  @Post(':gameId/vote')
  async votePlayer(
    @Req() req: any,
    @Param('gameId') gameId: string,
    @Body('targetId') targetId: string,
  ) {
    await this.gameService.votePlayer(gameId, req.user.id, targetId);
    return {
      success: true,
      message: '투표가 완료되었습니다.',
    };
  }

  @Post(':gameId/vote/process')
  async processVoting(@Param('gameId') gameId: string) {
    const ejectedUserId = await this.gameService.processVotingResult(gameId);
    return {
      success: true,
      data: {
        ejectedUserId,
      },
    };
  }

  @Post(':gameId/missions/complete')
  async completeMission(@Req() req: any, @Param('gameId') gameId: string) {
    await this.gameService.completeMission(gameId, req.user.id);
    return {
      success: true,
      message: '미션이 완료되었습니다.',
    };
  }
}
