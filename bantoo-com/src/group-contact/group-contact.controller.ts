import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { GroupContactService } from './group-contact.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('group-contact')
@UseGuards(JwtAuthGuard)
export class GroupContactController {
    constructor( private groupContactService: GroupContactService) {}

    @Post()
    addContactToGroup(@Body() body: { groupId: string, contactId: string }) {
        return this.groupContactService.addContactToGroup(body.groupId, body.contactId);
    }

    @Get()
    findAll() {
        return this.groupContactService.findAll();
    }

}
