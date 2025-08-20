import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game, GameStatus } from '../../entities/game.entity';
import {
  GamePlayer,
  PlayerRole,
  PlayerStatus,
  GameLocation,
} from '../../entities/game-player.entity';
import { Room, RoomStatus } from '../../entities/room.entity';
import { User } from '../../entities/user.entity';
import { RoomService } from '../room/room.service';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(Game)
    private gameRepository: Repository<Game>,
    @InjectRepository(GamePlayer)
    private gamePlayerRepository: Repository<GamePlayer>,
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private roomService: RoomService,
  ) {}

  async createGame(roomId: string): Promise<Game> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['participants'],
    });

    if (!room) {
      throw new NotFoundException('방을 찾을 수 없습니다.');
    }

    if (room.participants.length < 4) {
      throw new BadRequestException('최소 4명 이상이 필요합니다.');
    }

    // 게임 생성
    const game = this.gameRepository.create({
      room,
      totalPlayers: room.participants.length,
      status: GameStatus.IN_PROGRESS,
    });

    const savedGame = await this.gameRepository.save(game);

    // 플레이어 역할 배정
    const players = await this.assignRoles(savedGame, room.participants);

    // 방 상태 업데이트
    await this.roomService.updateRoomStatus(roomId, RoomStatus.IN_GAME);

    return savedGame;
  }

  private async assignRoles(game: Game, users: User[]): Promise<GamePlayer[]> {
    const playerCount = users.length;
    const impostorCount = playerCount <= 6 ? 1 : 2;

    // 랜덤하게 임포스터 선택
    const shuffled = [...users].sort(() => Math.random() - 0.5);
    const impostors = shuffled.slice(0, impostorCount);

    const gamePlayers: GamePlayer[] = [];

    for (const user of users) {
      const role = impostors.includes(user) ? PlayerRole.IMPOSTOR : PlayerRole.CITIZEN;

      const gamePlayer = this.gamePlayerRepository.create({
        game,
        user,
        role,
        status: PlayerStatus.ALIVE,
        currentLocation: GameLocation.CAFETERIA,
        isReady: false,
      });

      const savedPlayer = await this.gamePlayerRepository.save(gamePlayer);
      gamePlayers.push(savedPlayer);
    }

    return gamePlayers;
  }

  async getGameState(roomId: string): Promise<any> {
    const game = await this.gameRepository.findOne({
      where: { room: { id: roomId } },
      relations: ['players', 'players.user'],
      order: { createdAt: 'DESC' },
    });

    if (!game) {
      throw new NotFoundException('게임을 찾을 수 없습니다.');
    }

    return {
      id: game.id,
      status: game.status,
      totalPlayers: game.totalPlayers,
      alivePlayers: game.players.filter((p) => p.status === PlayerStatus.ALIVE).length,
      players: game.players.map((p) => ({
        userId: p.user.id,
        nickname: p.user.nickname,
        status: p.status,
        location: p.currentLocation,
        isReady: p.isReady,
      })),
      startedAt: game.startedAt,
    };
  }

  async getPlayerRole(gameId: string, userId: string): Promise<PlayerRole> {
    const player = await this.gamePlayerRepository.findOne({
      where: {
        game: { id: gameId },
        user: { id: userId },
      },
    });

    if (!player) {
      throw new NotFoundException('플레이어를 찾을 수 없습니다.');
    }

    return player.role;
  }

  async updatePlayerLocation(
    gameId: string,
    userId: string,
    location: GameLocation,
  ): Promise<void> {
    const player = await this.gamePlayerRepository.findOne({
      where: {
        game: { id: gameId },
        user: { id: userId },
      },
    });

    if (!player) {
      throw new NotFoundException('플레이어를 찾을 수 없습니다.');
    }

    if (player.status !== PlayerStatus.ALIVE) {
      throw new BadRequestException('사망한 플레이어는 이동할 수 없습니다.');
    }

    player.currentLocation = location;
    player.lastMoveAt = new Date();
    await this.gamePlayerRepository.save(player);
  }

  async killPlayer(gameId: string, killerId: string, targetId: string): Promise<void> {
    const killer = await this.gamePlayerRepository.findOne({
      where: {
        game: { id: gameId },
        user: { id: killerId },
      },
    });

    const target = await this.gamePlayerRepository.findOne({
      where: {
        game: { id: gameId },
        user: { id: targetId },
      },
    });

    if (!killer || !target) {
      throw new NotFoundException('플레이어를 찾을 수 없습니다.');
    }

    if (killer.role !== PlayerRole.IMPOSTOR) {
      throw new BadRequestException('임포스터만 킬할 수 있습니다.');
    }

    if (target.status !== PlayerStatus.ALIVE) {
      throw new BadRequestException('이미 사망한 플레이어입니다.');
    }

    if (killer.currentLocation !== target.currentLocation) {
      throw new BadRequestException('같은 위치에 있어야 킬할 수 있습니다.');
    }

    target.status = PlayerStatus.DEAD;
    target.killedBy = killerId;
    target.killedAt = new Date();
    await this.gamePlayerRepository.save(target);

    // 승리 조건 체크
    await this.checkWinCondition(gameId);
  }

  async votePlayer(gameId: string, voterId: string, targetId: string): Promise<void> {
    const voter = await this.gamePlayerRepository.findOne({
      where: {
        game: { id: gameId },
        user: { id: voterId },
      },
    });

    const target = await this.gamePlayerRepository.findOne({
      where: {
        game: { id: gameId },
        user: { id: targetId },
      },
    });

    if (!voter || !target) {
      throw new NotFoundException('플레이어를 찾을 수 없습니다.');
    }

    if (voter.status !== PlayerStatus.ALIVE) {
      throw new BadRequestException('사망한 플레이어는 투표할 수 없습니다.');
    }

    // 이전 투표 취소
    if (voter.votedFor) {
      const previousTarget = await this.gamePlayerRepository.findOne({
        where: {
          game: { id: gameId },
          user: { id: voter.votedFor },
        },
      });
      if (previousTarget) {
        previousTarget.votesReceived--;
        await this.gamePlayerRepository.save(previousTarget);
      }
    }

    // 새로운 투표
    voter.votedFor = targetId;
    target.votesReceived++;

    await this.gamePlayerRepository.save(voter);
    await this.gamePlayerRepository.save(target);
  }

  async processVotingResult(gameId: string): Promise<string | null> {
    const players = await this.gamePlayerRepository.find({
      where: {
        game: { id: gameId },
        status: PlayerStatus.ALIVE,
      },
      order: { votesReceived: 'DESC' },
    });

    if (players.length === 0) return null;

    const mostVoted = players[0];
    const totalVotes = players.reduce((sum, p) => sum + p.votesReceived, 0);

    // 과반수 이상 득표시 추방
    if (mostVoted.votesReceived > totalVotes / 2) {
      mostVoted.status = PlayerStatus.DEAD;
      await this.gamePlayerRepository.save(mostVoted);

      // 투표 초기화
      await this.resetVotes(gameId);

      // 승리 조건 체크
      await this.checkWinCondition(gameId);

      return mostVoted.userId;
    }

    // 투표 초기화
    await this.resetVotes(gameId);
    return null;
  }

  private async resetVotes(gameId: string): Promise<void> {
    await this.gamePlayerRepository.update(
      { game: { id: gameId } },
      { votesReceived: 0, votedFor: null },
    );
  }

  private async checkWinCondition(gameId: string): Promise<void> {
    const game = await this.gameRepository.findOne({
      where: { id: gameId },
      relations: ['players'],
    });

    if (!game) return;

    const alivePlayers = game.players.filter((p) => p.status === PlayerStatus.ALIVE);
    const aliveImpostors = alivePlayers.filter((p) => p.role === PlayerRole.IMPOSTOR);
    const aliveCitizens = alivePlayers.filter((p) => p.role === PlayerRole.CITIZEN);

    let winner = null;

    if (aliveImpostors.length === 0) {
      // 시민 승리
      winner = PlayerRole.CITIZEN;
    } else if (aliveImpostors.length >= aliveCitizens.length) {
      // 임포스터 승리
      winner = PlayerRole.IMPOSTOR;
    }

    if (winner) {
      game.status = GameStatus.COMPLETED;
      game.winner = winner;
      game.endedAt = new Date();
      await this.gameRepository.save(game);

      // 방 상태를 대기중으로 변경
      await this.roomService.updateRoomStatus(game.room.id, RoomStatus.WAITING);
    }
  }

  async completeMission(gameId: string, userId: string): Promise<void> {
    const player = await this.gamePlayerRepository.findOne({
      where: {
        game: { id: gameId },
        user: { id: userId },
      },
    });

    if (!player) {
      throw new NotFoundException('플레이어를 찾을 수 없습니다.');
    }

    if (player.role !== PlayerRole.CITIZEN) {
      throw new BadRequestException('시민만 미션을 수행할 수 있습니다.');
    }

    player.completedMissions++;
    await this.gamePlayerRepository.save(player);

    // 미션 완료 승리 조건 체크
    await this.checkMissionWinCondition(gameId);
  }

  private async checkMissionWinCondition(gameId: string): Promise<void> {
    const game = await this.gameRepository.findOne({
      where: { id: gameId },
      relations: ['players'],
    });

    if (!game) return;

    const citizens = game.players.filter((p) => p.role === PlayerRole.CITIZEN);
    const totalMissions = citizens.reduce((sum, p) => sum + p.completedMissions, 0);
    const requiredMissions = citizens.length * 5; // 각 시민당 5개 미션

    if (totalMissions >= requiredMissions) {
      game.status = GameStatus.COMPLETED;
      game.winner = PlayerRole.CITIZEN;
      game.endedAt = new Date();
      await this.gameRepository.save(game);

      // 방 상태를 대기중으로 변경
      await this.roomService.updateRoomStatus(game.room.id, RoomStatus.WAITING);
    }
  }
}
