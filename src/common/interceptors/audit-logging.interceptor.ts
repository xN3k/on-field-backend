import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';
import { RequestWithUser } from '../types/request-with-user';

/** Persists an AuditLog row for state-changing requests (skips GET/OPTIONS). */
@Injectable()
export class AuditLoggingInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }
    const req = context.switchToHttp().getRequest<RequestWithUser>();
    const method = req.method;
    const shouldAudit = !['GET', 'OPTIONS', 'HEAD'].includes(method);

    return next.handle().pipe(
      tap(() => {
        if (!shouldAudit) {
          return;
        }
        const res = context.switchToHttp().getResponse<{ statusCode: number }>();
        // Fire-and-forget; auditing must never block or fail the request.
        void this.prisma.auditLog
          .create({
            data: {
              actorId: req.user?.userId ?? null,
              action: `${method} ${req.route?.path ?? req.url}`,
              statusCode: res.statusCode ?? 200,
              metadata: { params: req.params, query: req.query },
            },
          })
          .catch(() => undefined);
      }),
    );
  }
}
