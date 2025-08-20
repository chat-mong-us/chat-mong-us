import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const { user, token } = await this.authService.validateOrCreateUser(
      loginDto.nickname,
    );
    
    return {
      success: true,
      data: {
        user: {
          id: user.id,
          nickname: user.nickname,
          sessionId: user.sessionId,
        },
        token,
      },
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Req() req: any) {
    await this.authService.logout(req.user.id);
    return {
      success: true,
      message: '로그아웃되었습니다.',
    };
  }

  @Get('validate')
  @UseGuards(JwtAuthGuard)
  async validate(@Req() req: any) {
    return {
      success: true,
      data: {
        user: {
          id: req.user.id,
          nickname: req.user.nickname,
        },
      },
    };
  }
}