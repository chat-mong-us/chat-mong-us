import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { AuthService } from '../modules/auth/auth.service';
import { RoomService } from '../modules/room/room.service';
import { ChatService } from '../modules/chat/chat.service';
import { GameService } from '../modules/game/game.service';
import { MessageType } from '../entities/chat-message.entity';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/',
})
export class GameGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('GameGateway');
  private connectedClients: Map<string, Socket> = new Map();

  constructor(
    private authService: AuthService,
    private roomService: RoomService,
    private chatService: ChatService,
    private gameService: GameService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    const clientId = client.id;
    this.connectedClients.set(clientId, client);
    this.logger.log(`Client connected: ${clientId}`);
    
    // 연결 성공 이벤트 전송
    client.emit('connected', {
      clientId,
      timestamp: new Date().toISOString(),
    });
  }

  async handleDisconnect(client: Socket) {
    const clientId = client.id;
    
    try {
      // 유저의 연결 상태 업데이트
      await this.authService.disconnectUser(clientId);
      
      // 유저가 속한 방이 있다면 처리
      const user = await this.authService.getUserBySocketId(clientId);
      if (user && user.currentRoom) {
        // 방의 다른 유저들에게 알림
        client.to(user.currentRoom.id).emit('room:userDisconnected', {
          userId: user.id,
          nickname: user.nickname,
        });
        
        // 시스템 메시지 생성
        await this.chatService.createSystemMessage(
          user.currentRoom.id,
          `${user.nickname}님이 연결이 끊어졌습니다.`
        );
      }
    } catch (error) {
      this.logger.error(`Error disconnecting user: ${error.message}`);
    }
    
    this.connectedClients.delete(clientId);
    this.logger.log(`Client disconnected: ${clientId}`);
  }

  // 유저 인증/입장
  @SubscribeMessage('user:join')
  async handleUserJoin(
    @MessageBody() data: { nickname: string; token?: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { nickname, token } = data;
      let user;
      
      if (token) {
        // 토큰이 있으면 재접속 처리
        user = await this.authService.validateToken(token);
      } else {
        // 새로운 유저
        const result = await this.authService.validateOrCreateUser(nickname);
        user = result.user;
      }
      
      // Socket ID 업데이트
      await this.authService.updateSocketId(user.id, client.id);
      
      // 클라이언트 메타데이터 저장
      client.data.userId = user.id;
      client.data.nickname = user.nickname;
      
      this.logger.log(`User joined: ${nickname} (${client.id})`);
      
      return {
        event: 'user:joined',
        data: {
          userId: user.id,
          nickname: user.nickname,
          sessionId: user.sessionId,
        },
      };
    } catch (error) {
      this.logger.error(`Error joining user: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 방 생성
  @SubscribeMessage('room:create')
  async handleRoomCreate(
    @MessageBody() data: { title: string; maxPlayers: number; isPrivate: boolean; password?: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      const room = await this.roomService.createRoom(userId, data);
      
      // 방에 입장
      client.join(room.id);
      
      // 시스템 메시지
      await this.chatService.createSystemMessage(
        room.id,
        `${client.data.nickname}님이 방을 생성했습니다.`
      );
      
      this.logger.log(`Room created: ${room.id} by ${client.data.nickname}`);
      
      return {
        event: 'room:created',
        data: room,
      };
    } catch (error) {
      this.logger.error(`Error creating room: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 방 입장
  @SubscribeMessage('room:join')
  async handleRoomJoin(
    @MessageBody() data: { roomId: string; password?: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      const room = await this.roomService.joinRoom(userId, data.roomId, { password: data.password });
      
      // Socket 방에 입장
      client.join(room.id);
      
      // 같은 방의 다른 유저들에게 알림
      client.to(room.id).emit('room:userJoined', {
        userId: client.data.userId,
        nickname: client.data.nickname,
      });
      
      // 시스템 메시지
      await this.chatService.createSystemMessage(
        room.id,
        `${client.data.nickname}님이 입장했습니다.`
      );
      
      this.logger.log(`User ${client.data.nickname} joined room: ${room.id}`);
      
      return {
        event: 'room:joined',
        data: room,
      };
    } catch (error) {
      this.logger.error(`Error joining room: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 방 나가기
  @SubscribeMessage('room:leave')
  async handleRoomLeave(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      await this.roomService.leaveRoom(userId, data.roomId);
      
      // Socket 방에서 나가기
      client.leave(data.roomId);
      
      // 같은 방의 다른 유저들에게 알림
      this.server.to(data.roomId).emit('room:userLeft', {
        userId: client.data.userId,
        nickname: client.data.nickname,
      });
      
      // 시스템 메시지
      await this.chatService.createSystemMessage(
        data.roomId,
        `${client.data.nickname}님이 퇴장했습니다.`
      );
      
      this.logger.log(`User ${client.data.nickname} left room: ${data.roomId}`);
      
      return {
        event: 'room:left',
        data: { roomId: data.roomId },
      };
    } catch (error) {
      this.logger.error(`Error leaving room: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 채팅 메시지
  @SubscribeMessage('chat:message')
  async handleChatMessage(
    @MessageBody() data: { roomId: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      const chatMessage = await this.chatService.createMessage(
        userId,
        data.roomId,
        data.message,
        MessageType.USER,
      );
      
      // 같은 방의 모든 유저에게 메시지 전송
      this.server.to(data.roomId).emit('chat:newMessage', {
        id: chatMessage.id,
        userId: userId,
        nickname: client.data.nickname,
        message: data.message,
        timestamp: chatMessage.createdAt,
        type: MessageType.USER,
      });
      
      this.logger.log(`Chat message in room ${data.roomId}: ${data.message}`);
      
      return {
        event: 'chat:sent',
        data: { messageId: chatMessage.id },
      };
    } catch (error) {
      this.logger.error(`Error sending message: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 게임 준비
  @SubscribeMessage('game:ready')
  async handleGameReady(
    @MessageBody() data: { roomId: string; isReady: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      // 같은 방의 모든 유저에게 준비 상태 알림
      this.server.to(data.roomId).emit('game:userReady', {
        userId: userId,
        nickname: client.data.nickname,
        isReady: data.isReady,
      });
      
      this.logger.log(`User ${client.data.nickname} ready status: ${data.isReady}`);
      
      return {
        event: 'game:readyChanged',
        data: { isReady: data.isReady },
      };
    } catch (error) {
      this.logger.error(`Error changing ready status: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 게임 시작
  @SubscribeMessage('game:start')
  async handleGameStart(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      // 게임 생성
      const game = await this.gameService.createGame(data.roomId);
      
      // 각 플레이어에게 역할 전송
      const room = await this.roomService.getRoom(data.roomId);
      for (const participant of room.participants) {
        const socketId = await this.getSocketIdByUserId(participant.id);
        if (socketId) {
          const role = await this.gameService.getPlayerRole(game.id, participant.id);
          this.server.to(socketId).emit('game:roleAssigned', {
            role,
            gameId: game.id,
          });
        }
      }
      
      // 같은 방의 모든 유저에게 게임 시작 알림
      this.server.to(data.roomId).emit('game:started', {
        gameId: game.id,
        startedAt: new Date().toISOString(),
      });
      
      // 시스템 메시지
      await this.chatService.createSystemMessage(
        data.roomId,
        '게임이 시작되었습니다!'
      );
      
      this.logger.log(`Game started in room: ${data.roomId}`);
      
      return {
        event: 'game:startInitiated',
        data: { gameId: game.id },
      };
    } catch (error) {
      this.logger.error(`Error starting game: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 위치 이동
  @SubscribeMessage('game:move')
  async handlePlayerMove(
    @MessageBody() data: { gameId: string; location: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      await this.gameService.updatePlayerLocation(data.gameId, userId, data.location as any);
      
      // 게임 상태 브로드캐스트
      const gameState = await this.gameService.getGameState(data.gameId);
      this.server.emit('game:stateUpdate', gameState);
      
      return {
        event: 'game:moved',
        data: { location: data.location },
      };
    } catch (error) {
      this.logger.error(`Error moving player: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 킬
  @SubscribeMessage('game:kill')
  async handleKill(
    @MessageBody() data: { gameId: string; targetId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      await this.gameService.killPlayer(data.gameId, userId, data.targetId);
      
      // 게임 상태 브로드캐스트
      const gameState = await this.gameService.getGameState(data.gameId);
      this.server.emit('game:stateUpdate', gameState);
      
      // 사망한 플레이어에게 알림
      const targetSocketId = await this.getSocketIdByUserId(data.targetId);
      if (targetSocketId) {
        this.server.to(targetSocketId).emit('game:killed', {
          killedBy: userId,
        });
      }
      
      return {
        event: 'game:killSuccess',
        data: { targetId: data.targetId },
      };
    } catch (error) {
      this.logger.error(`Error killing player: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // 투표
  @SubscribeMessage('game:vote')
  async handleVote(
    @MessageBody() data: { gameId: string; targetId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.userId;
      if (!userId) {
        throw new Error('인증이 필요합니다.');
      }
      
      await this.gameService.votePlayer(data.gameId, userId, data.targetId);
      
      // 투표 상태 브로드캐스트
      this.server.emit('game:voteUpdate', {
        voterId: userId,
        targetId: data.targetId,
      });
      
      return {
        event: 'game:voteSuccess',
        data: { targetId: data.targetId },
      };
    } catch (error) {
      this.logger.error(`Error voting: ${error.message}`);
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  // Helper method
  private async getSocketIdByUserId(userId: string): Promise<string | null> {
    for (const [socketId, socket] of this.connectedClients) {
      if (socket.data.userId === userId) {
        return socketId;
      }
    }
    return null;
  }
}