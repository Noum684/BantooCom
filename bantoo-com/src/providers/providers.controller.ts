import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ProvidersService } from './providers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string } };

@Controller('providers')
@UseGuards(JwtAuthGuard)
export class ProvidersController {
  constructor(private providersService: ProvidersService) {}

  @Post()
  create(@Req() req: AuthReq, @Body() body: { name: string; apiKey: string; type: string }) {
    return this.providersService.create(req.user.userId, body);
  }

  @Get()
  findAll(@Req() req: AuthReq) {
    return this.providersService.findAll();
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id') id: string) {
    return this.providersService.findOne(id);
  }

  @Patch(':id')
  update(@Req() req: AuthReq, @Param('id') id: string, @Body() body: { name?: string; apiKey?: string; type?: string }) {
    return this.providersService.update(id, body);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id') id: string) {
    return this.providersService.remove(id);
  }
}
