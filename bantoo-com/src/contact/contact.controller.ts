import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-conact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string } };

@Controller('contacts')
@UseGuards(JwtAuthGuard)
export class ContactController {
  constructor(private contactService: ContactService) {}

  @Post()
  create(@Req() req: AuthReq, @Body() body: CreateContactDto) {
    return this.contactService.create(req.user.userId, body);
  }

  @Get()
  findAll(@Req() req: AuthReq) {
    return this.contactService.findAllByUser(req.user.userId);
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id') id: string) {
    return this.contactService.findOne(req.user.userId, id);
  }

  @Patch(':id')
  update(@Req() req: AuthReq, @Param('id') id: string, @Body() dto: UpdateContactDto) {
    return this.contactService.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id') id: string) {
    return this.contactService.remove(req.user.userId, id);
  }
}