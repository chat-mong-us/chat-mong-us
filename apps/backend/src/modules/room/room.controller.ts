import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { RoomService } from './room.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/rooms')
@UseGuards(JwtAuthGuard)
export class RoomController {
  constructor(private roomService: RoomService) {}

  @Post()
  async createRoom(@Req() req: any, @Body() createRoomDto: CreateRoomDto) {
    const room = await this.roomService.createRoom(req.user.id, createRoomDto);
    return {
      success: true,
      data: room,
    };
  }

  @Get()
  async getRooms() {
    const rooms = await this.roomService.getRooms();
    return {
      success: true,
      data: rooms,
    };
  }

  @Get(':id')
  async getRoom(@Param('id') id: string) {
    const room = await this.roomService.getRoom(id);
    return {
      success: true,
      data: room,
    };
  }

  @Post(':id/join')
  async joinRoom(@Req() req: any, @Param('id') id: string, @Body() joinRoomDto: JoinRoomDto) {
    const room = await this.roomService.joinRoom(req.user.id, id, joinRoomDto);
    return {
      success: true,
      data: room,
    };
  }

  @Post(':id/leave')
  async leaveRoom(@Req() req: any, @Param('id') id: string) {
    await this.roomService.leaveRoom(req.user.id, id);
    return {
      success: true,
      message: '방에서 나갔습니다.',
    };
  }

  @Get('invite/:code')
  async getRoomByInviteCode(@Param('code') code: string) {
    const room = await this.roomService.getRoomByInviteCode(code);
    return {
      success: true,
      data: room,
    };
  }
}
