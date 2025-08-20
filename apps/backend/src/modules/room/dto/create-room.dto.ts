import { IsString, IsNumber, IsBoolean, IsOptional, MinLength, MaxLength, Min, Max } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @MinLength(2, { message: '방 제목은 2자 이상이어야 합니다.' })
  @MaxLength(30, { message: '방 제목은 30자 이하여야 합니다.' })
  title: string;

  @IsNumber()
  @Min(4, { message: '최소 인원은 4명입니다.' })
  @Max(10, { message: '최대 인원은 10명입니다.' })
  maxPlayers: number;

  @IsBoolean()
  @IsOptional()
  isPrivate?: boolean;

  @IsString()
  @IsOptional()
  @MinLength(4, { message: '비밀번호는 4자 이상이어야 합니다.' })
  password?: string;
}