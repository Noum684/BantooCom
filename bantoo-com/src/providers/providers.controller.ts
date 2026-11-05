import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ProvidersService } from './providers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('providers')
@UseGuards(JwtAuthGuard)
export class ProvidersController {
  constructor(private service: ProvidersService) { }

  @Get()
  findAll() { 
    return this.service.findAll(); 
  }

  @Get(':id')
  findOne(@Param('id') id: string) { 
    return this.service.findOne(id); 
  }

  @Post()
  create(@Body() body: any) { 
    return this.service.create(body); 
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) { 
    return this.service.update(id, body); 
  }

  @Delete(':id')
  remove(@Param('id') id: string) { 
    return this.service.remove(id); 
  }

  @Post(':id/set-default')
  setDefault(@Param('id') id: string) { 
    return this.service.setDefault(id); 
  }
}
