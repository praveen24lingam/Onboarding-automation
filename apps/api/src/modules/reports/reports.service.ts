import { Injectable } from '@nestjs/common';
import { ReportsRepository } from './reports.repository';
@Injectable()
export class ReportsService {
 constructor(private repo:ReportsRepository){}
 activeOnboarding(filters:any){ return this.repo.getActiveOnboarding(filters); }
 completionReport(filters:any){ return this.repo.getCompletionReport(filters); }
 delayReport(filters:any){ return this.repo.getDelayReport(filters); }
 upcomingJoiners(filters:any){ return this.repo.getUpcomingJoiners(filters); }
 convertToCsv(headers:string[], rows:any[]){
  return [headers.join(','), ...rows.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','))].join('\n');
 }
 flattenEmployeeRows(rows:any[]) {
  return rows.map((row) => ({
   id: row.id,
   name: row.user?.name,
   email: row.user?.email,
   stage: row.currentStage,
   status: row.status,
   department: row.department,
   dateOfJoining: row.dateOfJoining,
   completedAt: row.onboardingJourney?.completedAt,
  }));
 }
}
