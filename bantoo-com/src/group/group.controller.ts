import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { GroupService } from './group.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AddContactDto, AddContactsDto, CreateGroupDto, UpdateGroupDto } from './dto/group.dto';

type AuthReq = Request & { user: { userId: string } };

@Controller('groups')
@UseGuards(JwtAuthGuard)
export class GroupController {
  constructor(private groupService: GroupService) { }

  /** Création, avec éventuellement des contacts : { name, description?, contactIds? } */
  @Post()
  create(@Req() req: AuthReq, @Body() body: CreateGroupDto) {
    return this.groupService.create(req.user.userId, body);
  }

  @Get()
  findAll(@Req() req: AuthReq) {
    return this.groupService.findAllByUser(req.user.userId);
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.groupService.findOne(req.user.userId, id);
  }

  @Patch(':id')
  update(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: UpdateGroupDto) {
    return this.groupService.update(req.user.userId, id, body);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.groupService.remove(req.user.userId, id);
  }

  @Post(':id/contacts')
  addContact(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: AddContactDto) {
    return this.groupService.addContact(req.user.userId, id, body.contactId);
  }

  @Post(':id/contacts/bulk')
  addContacts(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() body: AddContactsDto) {
    return this.groupService.addContacts(req.user.userId, id, body.contactIds);
  }

  @Delete(':id/contacts/:contactId')
  removeContact(
    @Req() req: AuthReq,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('contactId', new ParseUUIDPipe()) contactId: string,
  ) {
    return this.groupService.removeContact(req.user.userId, id, contactId);
  }
}
