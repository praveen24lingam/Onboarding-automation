import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class ScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const { employeeId } = request.params;

    if (!employeeId) return true; // No employee scope

    // PNC can access all
    if (user.role === 'PNC') return true;

    // TODO: Implement scope logic for other roles
    // MANAGER can only access their direct reports
    // BUDDY can only access assigned employees
    // EMPLOYEE can only access themselves

    throw new ForbiddenException('You do not have permission to access this resource');
  }
}
