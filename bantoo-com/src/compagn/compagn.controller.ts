import { Controller, Post, Get, Body, Param, Req, UseGuards, Delete, Patch } from '@nestjs/common';
import { CampagnsService } from './compagn.service';
import { CreateCampagnDto } from './dto/create-campagn.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateCampagnDto } from './dto/update-campagn.dto';

type AuthReq = Request & { user: { userId: string } };
@Controller('campagns')
@UseGuards(JwtAuthGuard)
export class CampagnsController {
  constructor(private readonly service: CampagnsService) {}

  @Post()
  create(@Req() req: AuthReq, @Body() body: CreateCampagnDto) {
    return this.service.create(req.user.userId, body);
  }

  @Get()
  findAll(@Req() req: AuthReq) {
    return this.service.findAllByUser(req.user.userId);
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id') id: string) {
    return this.service.findOne(req.user.userId, id);
  }

  @Patch(':id')
  update(@Req() req: AuthReq  , @Param('id') id: string, @Body() dto: UpdateCampagnDto) {
    return this.service.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id') id: string) {
    return this.service.remove(req.user.userId, id);
  }

  @Post(':id/send')
  send(@Req() req: AuthReq, @Param('id') id: string) {
    return this.service.sendCampagn(req.user.userId, id);
  }
}
