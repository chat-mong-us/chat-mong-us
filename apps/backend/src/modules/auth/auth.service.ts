import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../entities/user.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateOrCreateUser(nickname: string): Promise<{ user: User; token: string }> {
    // 닉네임 중복 체크
    let user = await this.userRepository.findOne({
      where: { nickname },
    });

    if (user && user.isOnline) {
      throw new ConflictException('이미 사용 중인 닉네임입니다.');
    }

    if (!user) {
      // 새 유저 생성
      user = this.userRepository.create({
        nickname,
        sessionId: uuidv4(),
        isOnline: true,
        lastActiveAt: new Date(),
      });
      await this.userRepository.save(user);
    } else {
      // 기존 유저 재접속
      user.sessionId = uuidv4();
      user.isOnline = true;
      user.lastActiveAt = new Date();
      await this.userRepository.save(user);
    }

    // JWT 토큰 생성
    const payload = {
      sub: user.id,
      nickname: user.nickname,
      sessionId: user.sessionId,
    };
    const token = this.jwtService.sign(payload);

    return { user, token };
  }

  async logout(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      isOnline: false,
      socketId: null,
    });
  }

  async validateToken(token: string): Promise<User> {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.userRepository.findOne({
        where: {
          id: payload.sub,
          sessionId: payload.sessionId,
        },
      });

      if (!user) {
        throw new UnauthorizedException('유효하지 않은 토큰입니다.');
      }

      return user;
    } catch (error) {
      throw new UnauthorizedException('유효하지 않은 토큰입니다.');
    }
  }

  async updateSocketId(userId: string, socketId: string): Promise<void> {
    await this.userRepository.update(userId, {
      socketId,
      isOnline: true,
      lastActiveAt: new Date(),
    });
  }

  async disconnectUser(socketId: string): Promise<void> {
    await this.userRepository.update(
      { socketId },
      {
        isOnline: false,
        socketId: null,
      },
    );
  }

  async getUserBySocketId(socketId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { socketId },
      relations: ['currentRoom'],
    });
  }
}