import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@watch/common/decorators';
import { AdminRole } from '@watch/common/enum';
import { AuthError, ForbiddenException } from '@watch/error';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  // Định nghĩa thứ tự cấp bậc từ thấp đến cao
  private readonly roleHierarchy = {
    [AdminRole.EMPLOYEE]: 1,
    [AdminRole.ADMIN]: 2,
    [AdminRole.SUPER_ADMIN]: 3,
  };

  constructor(private reflector: Reflector) {
    this.logger.log('Roles Guard initialized');
  }

  canActivate(context: ExecutionContext): boolean {
    try {
      this.logger.debug('Checking roles for request');
      const requiredRoles = this.reflector.getAllAndOverride<AdminRole[]>(
        ROLES_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (!requiredRoles) {
        this.logger.debug('No roles required for this route, allowing access');
        return true;
      }

      const { user } = context.switchToHttp().getRequest();

      if (!user) {
        return false;
      }

      this.logger.debug(
        `User role: ${user.role}, Required roles: ${requiredRoles.join(', ')}`,
      );

      // Kiểm tra theo cấp bậc
      const hasPermission = this.checkRoleHierarchy(user.role, requiredRoles);

      if (!hasPermission) {
        throw new ForbiddenException(AuthError.INSUFFICIENT_PERMISSIONS);
      }

      this.logger.debug(
        `User ${user.id} has sufficient permissions, allowing access`,
      );
      return true;
    } catch (error) {
      this.logger.error(`Error checking roles: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Kiểm tra xem user có đủ quyền theo cấp bậc không
   * SUPER_ADMIN có thể truy cập tất cả
   * ADMIN có thể truy cập ADMIN và EMPLOYEE
   * EMPLOYEE chỉ có thể truy cập EMPLOYEE
   */
  private checkRoleHierarchy(
    userRole: AdminRole,
    requiredRoles: AdminRole[],
  ): boolean {
    const userRoleLevel = this.roleHierarchy[userRole];

    if (!userRoleLevel) {
      this.logger.warn(`Unknown user role: ${userRole}`);
      return false;
    }

    // Tìm quyền thấp nhất trong các quyền yêu cầu
    const minRequiredLevel = Math.min(
      ...requiredRoles.map((role) => this.roleHierarchy[role] || 0),
    );

    // User phải có cấp bậc >= cấp bậc thấp nhất yêu cầu
    const hasPermission = userRoleLevel >= minRequiredLevel;

    this.logger.debug(
      `User level: ${userRoleLevel}, Min required level: ${minRequiredLevel}, Has permission: ${hasPermission}`,
    );

    return hasPermission;
  }
}
