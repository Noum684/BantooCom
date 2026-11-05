import { Body, Controller, Get, Patch, Post, Req, UseGuards} from '@nestjs/common';
import { Request } from 'express';
import { CompanyService } from './company.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

type AuthRequest = Request & {
    user: { userId: string };
};

@Controller('company')
@UseGuards(JwtAuthGuard)
export class CompanyController {
    constructor(
        private readonly companyService: CompanyService,
    ) { }


    @Get('me')
    @UseGuards(JwtAuthGuard)
    getMyCompany(@Req() req: AuthRequest) {
        return this.companyService.getMyCompany(
            req.user.userId,
        );
    }

    @Post()
    create(
        @Req() req: AuthRequest,
        @Body() body: CreateCompanyDto,
    ) {
        return this.companyService.createCompany(
            req.user.userId,
            body,
        );
    }

    

    @Patch('me')
    updateMyCompany(
        @Req() req: AuthRequest,
        @Body() body: UpdateCompanyDto,
    ) {
        return this.companyService.updateMyCompany(
            req.user.userId,
            body,
        );
    }
}