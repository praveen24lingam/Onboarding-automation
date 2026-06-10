import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    };

    // Handle HTTP exceptions
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        errorResponse.error.message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const res = exceptionResponse as any;
        errorResponse.error.message = res.message || 'An error occurred';
        errorResponse.error.code = res.error || 'HTTP_ERROR';

        // Handle validation errors
        if (Array.isArray(res.message)) {
          errorResponse.error.details = res.message.map((msg: any) => ({
            field: msg.property,
            message: Object.values(msg.constraints || {})[0],
          }));
          errorResponse.error.message = 'Validation failed';
          errorResponse.error.code = 'VALIDATION_ERROR';
        }
      }
    }

    // Handle specific exceptions
    if (exception instanceof BadRequestException) {
      errorResponse.error.code = 'BAD_REQUEST';
    } else if (exception instanceof ForbiddenException) {
      errorResponse.error.code = 'FORBIDDEN';
      status = HttpStatus.FORBIDDEN;
    } else if (exception instanceof UnauthorizedException) {
      errorResponse.error.code = 'UNAUTHORIZED';
      status = HttpStatus.UNAUTHORIZED;
    } else if (exception instanceof NotFoundException) {
      errorResponse.error.code = 'NOT_FOUND';
      status = HttpStatus.NOT_FOUND;
    }

    // Log error
    console.error({
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      statusCode: status,
      error: exception.message,
      stack: exception.stack,
    });

    response.status(status).json(errorResponse);
  }
}
