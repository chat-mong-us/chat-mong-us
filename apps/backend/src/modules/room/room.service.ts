import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room, RoomStatus } from '../../entities/room.entity';
import { User } from '../../entities/user.entity';
import { CreateRoomDto } from './dto/create-room.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createRoom(userId: string, createRoomDto: CreateRoomDto): Promise<Room> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    // 이미 방에 참여중인지 확인
    if (user.currentRoom) {
      throw new BadRequestException('이미 다른 방에 참여중입니다.');
    }

    // 초대 코드 생성
    const inviteCode = Math.random().toString(36).substr(2, 6).toUpperCase();

    // 비밀번호 해싱 (비공개 방인 경우)
    let hashedPassword = null;
    if (createRoomDto.isPrivate && createRoomDto.password) {
      hashedPassword = await bcrypt.hash(createRoomDto.password, 10);
    }

    // 방 생성
    const room = this.roomRepository.create({
      title: createRoomDto.title,
      host: user,
      maxPlayers: createRoomDto.maxPlayers || 10,
      isPrivate: createRoomDto.isPrivate || false,
      password: hashedPassword,
      inviteCode,
      participants: [user],
      currentPlayers: 1,
    });

    const savedRoom = await this.roomRepository.save(room);

    // 유저의 현재 방 업데이트
    user.currentRoom = savedRoom;
    await this.userRepository.save(user);

    return savedRoom;
  }

  async getRooms(): Promise<Room[]> {
    return this.roomRepository.find({
      where: { status: RoomStatus.WAITING },
      relations: ['host'],
      order: { createdAt: 'DESC' },
    });
  }

  async getRoom(roomId: string): Promise<Room> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['host', 'participants'],
    });

    if (!room) {
      throw new NotFoundException('방을 찾을 수 없습니다.');
    }

    return room;
  }

  async joinRoom(userId: string, roomId: string, joinRoomDto?: JoinRoomDto): Promise<Room> {
    const user = await this.userRepository.findOne({ 
      where: { id: userId },
      relations: ['currentRoom'],
    });
    
    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    if (user.currentRoom) {
      throw new BadRequestException('이미 다른 방에 참여중입니다.');
    }

    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['participants'],
    });

    if (!room) {
      throw new NotFoundException('방을 찾을 수 없습니다.');
    }

    if (room.status !== RoomStatus.WAITING) {
      throw new BadRequestException('게임이 이미 진행중입니다.');
    }

    if (room.currentPlayers >= room.maxPlayers) {
      throw new BadRequestException('방이 가득 찼습니다.');
    }

    // 비밀번호 확인 (비공개 방인 경우)
    if (room.isPrivate && room.password) {
      if (!joinRoomDto?.password) {
        throw new BadRequestException('비밀번호가 필요합니다.');
      }
      
      const isPasswordValid = await bcrypt.compare(joinRoomDto.password, room.password);
      if (!isPasswordValid) {
        throw new BadRequestException('비밀번호가 일치하지 않습니다.');
      }
    }

    // 방 참가
    room.participants.push(user);
    room.currentPlayers++;
    await this.roomRepository.save(room);

    // 유저의 현재 방 업데이트
    user.currentRoom = room;
    await this.userRepository.save(user);

    return room;
  }

  async leaveRoom(userId: string, roomId: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['currentRoom'],
    });

    if (!user || !user.currentRoom || user.currentRoom.id !== roomId) {
      throw new BadRequestException('해당 방에 참여중이지 않습니다.');
    }

    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['participants', 'host'],
    });

    if (!room) {
      throw new NotFoundException('방을 찾을 수 없습니다.');
    }

    // 참가자 목록에서 제거
    room.participants = room.participants.filter(p => p.id !== userId);
    room.currentPlayers--;

    // 호스트가 나가는 경우
    if (room.host.id === userId) {
      if (room.participants.length > 0) {
        // 다른 참가자를 호스트로 지정
        room.host = room.participants[0];
      } else {
        // 방 삭제
        await this.roomRepository.remove(room);
        user.currentRoom = null;
        await this.userRepository.save(user);
        return;
      }
    }

    await this.roomRepository.save(room);

    // 유저의 현재 방 제거
    user.currentRoom = null;
    await this.userRepository.save(user);
  }

  async updateRoomStatus(roomId: string, status: RoomStatus): Promise<void> {
    await this.roomRepository.update(roomId, { status });
  }

  async getRoomByInviteCode(inviteCode: string): Promise<Room> {
    const room = await this.roomRepository.findOne({
      where: { inviteCode },
      relations: ['host', 'participants'],
    });

    if (!room) {
      throw new NotFoundException('초대 코드가 유효하지 않습니다.');
    }

    return room;
  }
}