import {
  Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TicketingService } from './ticketing.service';
import { CreateEventDto, ScanDto, SendTicketDto, UpdateEventDto } from './dto/ticketing.dto';

type AuthReq = Request & { user: { userId: string } };
const num = (v?: string) => (v !== undefined && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined);
const uuid = (v?: string) => (v && /^[0-9a-f-]{36}$/i.test(v) ? v : undefined);

@Controller('ticketing')
@UseGuards(JwtAuthGuard)
export class TicketingController {
  constructor(private readonly service: TicketingService) {}

  // Évènements
  @Get('events')
  listEvents(@Req() req: AuthReq, @Query('status') status?: string) {
    return this.service.listEvents(req.user.userId, status);
  }

  @Post('events')
  createEvent(@Req() req: AuthReq, @Body() dto: CreateEventDto) {
    return this.service.createEvent(req.user.userId, dto);
  }

  @Get('events/:id')
  getEvent(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.getEvent(req.user.userId, id);
  }

  @Patch('events/:id')
  updateEvent(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateEventDto) {
    return this.service.updateEvent(req.user.userId, id, dto);
  }

  @Delete('events/:id')
  deleteEvent(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.deleteEvent(req.user.userId, id);
  }

  // Tickets
  @Get('tickets')
  listTickets(
    @Req() req: AuthReq,
    @Query('eventId') eventId?: string,
    @Query('status') status?: string,
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listTickets(req.user.userId, {
      eventId: uuid(eventId), status, q: q?.trim() || undefined, page: num(page), limit: num(limit),
    });
  }

  @Get('tickets/:id')
  getTicket(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.getTicket(req.user.userId, id);
  }

  @Patch('tickets/:id/cancel')
  cancelTicket(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.cancelTicket(req.user.userId, id);
  }

  @Post('tickets/:id/send')
  sendTicket(@Req() req: AuthReq, @Param('id', new ParseUUIDPipe()) id: string, @Body() dto: SendTicketDto) {
    return this.service.sendTicket(req.user.userId, id, dto.channel);
  }

  // Scans
  @Post('scans')
  scan(@Req() req: AuthReq, @Body() dto: ScanDto) {
    return this.service.scan(req.user.userId, dto);
  }

  @Get('scans')
  listScans(
    @Req() req: AuthReq,
    @Query('eventId') eventId?: string,
    @Query('result') result?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listScans(req.user.userId, { eventId: uuid(eventId), result, limit: num(limit) });
  }

  // Statistiques
  @Get('stats')
  stats(@Req() req: AuthReq, @Query('eventId') eventId?: string) {
    return this.service.stats(req.user.userId, uuid(eventId));
  }
}
