import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';
import { Request, Response } from 'express';

/** Forma de la respuesta de error que devuelve la API REST. */
interface ErrorResponseBody {
  statusCode: number;
  message: string | string[];
  path: string;
  timestamp: string;
}

/**
 * Aspecto de **manejo de errores**: atrapa cualquier excepción que no se
 * haya manejado, la registra en el log y responde de forma uniforme.
 *
 * - Errores del cliente (4xx) → `warn`.
 * - Errores del servidor (5xx) → `error`, con la traza para depurar.
 *
 * En REST arma la respuesta JSON. En GraphQL devuelve la excepción para
 * que Apollo la convierta en el arreglo `errors` estándar.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errores');

  /**
   * Registra la excepción y responde al cliente.
   * @param exception Error lanzado en cualquier parte de la petición.
   * @param host Acceso a la petición y la respuesta.
   * @returns En GraphQL, la misma excepción; en REST no devuelve nada.
   */
  catch(exception: unknown, host: ArgumentsHost): unknown {
    const statusCode = getStatus(exception);
    const message = getMessage(exception);
    this.logException(statusCode, message, exception);

    if (host.getType<GqlContextType>() === 'graphql') {
      return exception;
    }

    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const body: ErrorResponseBody = {
      statusCode,
      message,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    };
    http.getResponse<Response>().status(statusCode).json(body);
    return undefined;
  }

  /**
   * Escribe el error en el log con el nivel adecuado.
   * @param statusCode Código HTTP del error.
   * @param message Mensaje del error.
   * @param exception Error original (para la traza).
   */
  private logException(statusCode: number, message: string | string[], exception: unknown): void {
    const text = `${statusCode} - ${[message].flat().join(' | ')}`;
    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(text, exception instanceof Error ? exception.stack : undefined);
    } else {
      this.logger.warn(text);
    }
  }
}

/**
 * Obtiene el código HTTP de la excepción (500 si no es una `HttpException`).
 * @param exception Error lanzado.
 * @returns Código HTTP.
 */
function getStatus(exception: unknown): number {
  return exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
}

/**
 * Obtiene el mensaje de la excepción. Los errores de validación traen una
 * lista de mensajes, uno por cada campo inválido.
 * @param exception Error lanzado.
 * @returns Mensaje o lista de mensajes.
 */
function getMessage(exception: unknown): string | string[] {
  if (exception instanceof HttpException) {
    const response = exception.getResponse();
    if (typeof response === 'object' && response !== null && 'message' in response) {
      return (response as { message: string | string[] }).message;
    }
    return exception.message;
  }
  return 'Error interno del servidor';
}
