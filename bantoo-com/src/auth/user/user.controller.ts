import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from '../dto/uptdate.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateMemberDto } from '../../company/dto/create-member.dto';


type AuthReq = Request & {user: {userId: string}};

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll(@Req() req: AuthReq) {
    return this.userService.findAll(req.user.userId);
  }

  @Post()
  create(@Req() req: AuthReq, @Body() dto: CreateMemberDto){
    return this.userService.create(req.user.userId, dto)
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.userService.findOne(req.user.userId, id);
  }

  @Patch(':id/toggle-status')
    toggleStatus(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string){
      return this.userService.toggleStatus(req.user.userId, id)
    }

  @Patch(':id')
  update(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUserDto) {
    return this.userService.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.userService.remove(req.user.userId, id);
  }
}
