import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { AUDIT_ACTION_KEY } from '../decorators/audit.constants';
import { describeExecution } from '../utils/execution-context.util';

/**
 * Aspecto de **auditoría**: deja constancia de cada cambio en el catálogo.
 *
 * Solo se ejecuta en los métodos marcados con `@Audit('ACCION')` y solo
 * registra cuando la operación terminó bien (advice "after returning").
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Auditoria');

  constructor(private readonly reflector: Reflector) {}

  /**
   * Lee la acción del decorador y la registra cuando el método termina con éxito.
   * @param context Contexto de la petición (REST o GraphQL).
   * @param next Permite continuar con el método real.
   * @returns El mismo resultado del método, sin modificarlo.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const action = this.reflector.get<string>(AUDIT_ACTION_KEY, context.getHandler());
    const { channel } = describeExecution(context);

    return next.handle().pipe(
      tap((result) => this.logger.log(`${action} por ${channel} -> muestra ${extractId(result)}`)),
    );
  }
}

/**
 * Obtiene el id del resultado, si lo tiene.
 * @param result Valor que devolvió el método auditado.
 * @returns El id, o `"sin id"` si el resultado no tiene.
 */
function extractId(result: unknown): string {
  const id = (result as { id?: string } | null)?.id;
  return id ?? 'sin id';
}
