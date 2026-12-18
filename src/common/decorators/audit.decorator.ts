import { applyDecorators, SetMetadata, UseInterceptors } from '@nestjs/common';
import { AuditInterceptor } from '../interceptors/audit.interceptor';
import { AUDIT_ACTION_KEY } from './audit.constants';

/**
 * Marca un método para que quede registrado en la bitácora de auditoría.
 *
 * En términos de AOP, este decorador es el **pointcut**: dice *dónde* se
 * aplica el aspecto. El **advice** (lo que se ejecuta) vive en
 * {@link AuditInterceptor}. Así el método de negocio no tiene ni una línea
 * de auditoría.
 *
 * @param action Nombre de la acción que se registrará, por ejemplo `CREAR_MUESTRA`.
 * @returns Decorador que se coloca sobre el método.
 *
 * @example
 * ```ts
 * @Post()
 * @Audit('CREAR_MUESTRA')
 * create(@Body() input: CreateSampleInput) { ... }
 * ```
 */
export function Audit(action: string) {
  return applyDecorators(SetMetadata(AUDIT_ACTION_KEY, action), UseInterceptors(AuditInterceptor));
}
