import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from './common/filters/exception.filter';
import { HealthController } from './health.controller';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { AuditModule } from './modules/audit/audit.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { JourneyModule } from './modules/journey/journey.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { EmployeeTasksModule } from './modules/employee-tasks/employee-tasks.module';
import { SubmissionsModule } from './modules/submissions/submissions.module';
import { ApprovalGatesModule } from './modules/approval-gates/approval-gates.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportsModule } from './modules/reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EventEmitterModule.forRoot(),
    AuthModule,
    UsersModule,
    EmployeesModule,
    AuditModule,
    JourneyModule,
    TasksModule,
    EmployeeTasksModule,
    SubmissionsModule,
    ApprovalGatesModule,
    NotificationsModule,
    ReportsModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
