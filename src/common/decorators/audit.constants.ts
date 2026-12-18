/**
 * Clave con la que el decorador `@Audit()` guarda el nombre de la acción
 * en los metadatos del método, para que `AuditInterceptor` la lea.
 */
export const AUDIT_ACTION_KEY = 'audit:action';
