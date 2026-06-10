import { Controller, Get, Header, Query, Req, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ReportsService } from './reports.service';

@Controller('api/v1/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PNC')
export class ReportsController {
 constructor(private s:ReportsService){}
 private respond(req:any, res:Response, report:any, filename:string) {
   const rows = this.s.flattenEmployeeRows(report.data);
   if (req.headers?.accept === 'text/csv') {
    const headers = Object.keys(rows[0] ?? { id:'', name:'', email:'', stage:'', status:'', department:'', dateOfJoining:'', completedAt:'' });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
    return res.send(this.s.convertToCsv(headers, rows));
   }
   return res.json({ data: report.data, meta: report.meta });
 }
 @Get('active-onboarding') async active(@Query() q:any, @Req() req:any, @Res() res:Response){ return this.respond(req, res, await this.s.activeOnboarding(q), 'active-onboarding'); }
 @Get('completion') async completion(@Query() q:any, @Req() req:any, @Res() res:Response){ return this.respond(req, res, await this.s.completionReport(q), 'completion'); }
 @Get('delays') async delays(@Query() q:any, @Req() req:any, @Res() res:Response){ return this.respond(req, res, await this.s.delayReport(q), 'delays'); }
 @Get('upcoming-joiners') async upcoming(@Query() q:any, @Req() req:any, @Res() res:Response){ return this.respond(req, res, await this.s.upcomingJoiners(q), 'upcoming-joiners'); }
}
