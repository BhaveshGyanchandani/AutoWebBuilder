import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { ApiErrorBody } from '@website-platform/types';

const REASONS: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  413: 'Payload Too Large',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  503: 'Service Unavailable',
};

/**
 * Last line of defence. Every error leaves the API in the same shape, and unexpected errors
 * NEVER leak messages or stack traces (docs/SECURITY.md) — those only go to the server log.
 */
const isClientError = (e: unknown): e is { status: number } =>
  typeof e === 'object' && e !== null && typeof (e as { status?: unknown }).status === 'number' &&
  (e as { status: number }).status >= 400 && (e as { status: number }).status < 500 && (e as { expose?: unknown }).expose === true;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const res = http.getResponse<Response>();
    const req = http.getRequest<Request & { id?: string | number }>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: ApiErrorBody['details'];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        const b = body as { message?: unknown; details?: ApiErrorBody['details'] };
        if (typeof b.message === 'string') message = b.message;
        else if (Array.isArray(b.message)) message = b.message.join('; ');
        else message = exception.message;
        details = b.details;
      }
    } else if (isClientError(exception)) {
      // body-parser / http-errors failures (oversized or malformed bodies): a 4xx caused by the caller.
      status = exception.status;
      message = status === HttpStatus.PAYLOAD_TOO_LARGE ? 'Request body too large' : 'Malformed request';
    } else {
      this.logger.error(
        { err: exception, requestId: req.id },
        `Unhandled exception on ${req.method} ${req.url}`,
      );
    }

    if (status === 429) message = 'Too many requests. Please wait a moment and try again.';

    const payload: ApiErrorBody = {
      statusCode: status,
      error: REASONS[status] ?? 'Error',
      message,
      ...(details ? { details } : {}),
      ...(req.id !== undefined ? { requestId: String(req.id) } : {}),
    };
    res.status(status).json(payload);
  }
}
