import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('roles')
@UseGuards(JwtAuthGuard)
export class RolesController {
    constructor(private service: RolesService) { }

    @Get()
    findAll() { 
        return this.service.findAll(); 
    }

    @Get('permissions')
    getPermissions() { 
        return this.service.getPermissions(); 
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

    @Post('seed')
    seed() { 
        return this.service.seed(); 
    }
}
