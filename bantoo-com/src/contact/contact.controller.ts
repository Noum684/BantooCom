import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-conact.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string, sub: string } };

function getUserId(req: AuthReq): string {
  return req.user?.userId || req.user?.sub;
}

@Controller('contacts')
@UseGuards(JwtAuthGuard)
export class ContactController {
  constructor(private contactService: ContactService) { }

  @Get()
  findAll(
    @Req() req: AuthReq,
    @Query('search') search?: string,
    @Query('hasConsent') hasConsent?: string,
    @Query('optedOut') optedOut?: string,
  ) {
    return this.contactService.findAll(getUserId(req), {
      search,
      hasConsent: hasConsent !== undefined ? hasConsent === 'true' : undefined,
      optedOut: optedOut !== undefined ? optedOut === 'true' : undefined
    });
  }

  @Get('stats/consent')
  consentStats(@Query() req: AuthReq) {
    const userId = getUserId(req);
    if( !userId) return{
      total:0,
      consented:0,
      optedOut:0,
      noConsent:0,
      reachable:0
    };
    return this.contactService.consentStats(userId);
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.contactService.findOne(getUserId(req), id);
  }

  @Post()
  create(@Req() req: AuthReq, @Body() body: CreateContactDto) {
    return this.contactService.create(getUserId(req), body);
  }

  @Post('bulk')
  async createBulk(@Req() req: AuthReq, @Body() body: any[]) {
    // console.log('DEBUG email contact[0]:', JSON.stringify(body.contacts[0]));
    return this.contactService.createBulk(getUserId(req), body);
  }

  @Post(':id/opt-out')
  optOut(@Req() req: AuthReq, @Param('id') id: string, @Body() body: { reason?: string }) {
    return this.contactService.optOut(getUserId(req), id, body.reason)
  }

  @Patch(':id')
  update(@Req() req: AuthReq, @Param('id') id: string, @Body() body: any) {
    return this.contactService.update(getUserId(req), id, body);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id') id: string) {
    return this.contactService.remove(getUserId(req), id);
  }
}