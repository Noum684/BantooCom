import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { GroupService } from './group.service';
import { GroupEntity } from './entities/group.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string } };

@Controller('group')
@UseGuards(JwtAuthGuard)
export class GroupController {
    constructor( private groupService: GroupService) {}

    @Post()
  create(@Req() req: AuthReq, @Body() body: { name: string; description?: string }) {
    return this.groupService.create(req.user.userId, body);
  }

  @Get()
  findAll(@Req() req: AuthReq) {
    return this.groupService.findAllByUser(req.user.userId);
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id') id: string) {
    return this.groupService.findOne(req.user.userId, id);
  }

  @Patch(':id')
  update(@Req() req: AuthReq, @Param('id') id: string, @Body() body: { name?: string; description?: string }) {
    return this.groupService.update(req.user.userId, id, body);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id') id: string) {
    return this.groupService.remove(req.user.userId, id);
  }

  @Post(':id/contacts')
  addContact(@Req() req: AuthReq, @Param('id') id: string, @Body() body: { contactId: string }) {
    return this.groupService.addContact(req.user.userId, id, body.contactId);
  }

  @Delete(':id/contacts/:contactId')
  removeContact(@Req() req: AuthReq, @Param('id') id: string, @Param('contactId') contactId: string) {
    return this.groupService.removeContact(req.user.userId, id, contactId);
  }
}
