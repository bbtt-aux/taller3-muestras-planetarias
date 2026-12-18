import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { describeExecution } from '../utils/execution-context.util';

/**
 * Aspecto de **registro de peticiones**.
 *
 * Se aplica de forma global (ver `AppModule`) a todos los endpoints REST y a
 * todas las consultas y mutaciones GraphQL. Registra:
 * - antes de ejecutar el método: qué operación empieza;
 * - después: si terminó bien o con error, y cuánto tardó en milisegundos.
 *
 * Funciona como un advice "around" de AOP: envuelve la ejecución del método.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Peticiones');

  /**
   * Envuelve la ejecución del método para medir y registrar.
   * @param context Contexto de la petición (REST o GraphQL).
   * @param next Permite continuar con el método real.
   * @returns El mismo resultado del método, sin modificarlo.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { channel, operation } = describeExecution(context);
    const startedAt = Date.now();
    this.logger.log(`[${channel}] Inicia ${operation}`);

    return next.handle().pipe(
      tap({
        next: () => this.logger.log(`[${channel}] Termina ${operation} en ${Date.now() - startedAt} ms`),
        error: (error: Error) =>
          this.logger.warn(`[${channel}] Falla ${operation} en ${Date.now() - startedAt} ms: ${error.message}`),
      }),
    );
  }
}
