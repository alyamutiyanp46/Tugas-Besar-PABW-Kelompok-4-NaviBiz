import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

interface AuthenticatedRequest {
  userId?: string;
}

/** Ambil userId yang sudah diisi oleh AuthGuard / OptionalAuthGuard dari JWT. */
export const CurrentUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.userId ?? '';
  },
);
