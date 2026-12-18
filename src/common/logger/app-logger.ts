import { ConsoleLogger } from '@nestjs/common';
import { appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';

/** Carpeta donde se guardan los logs (está en `.gitignore`). */
const LOG_DIRECTORY = join(process.cwd(), 'logs');

/** Archivo donde se guardan los logs. */
const LOG_FILE = join(LOG_DIRECTORY, 'app.log');

/**
 * Logger del servidor.
 *
 * Hace lo mismo que el logger normal de NestJS (mostrar en consola con
 * colores, nivel y contexto) y además guarda cada línea en `logs/app.log`,
 * para poder revisar lo que pasó aunque se cierre la terminal.
 *
 * Niveles usados: `log` (info), `warn` (errores del cliente), `error`
 * (fallos del servidor), `debug` y `verbose`.
 */
export class AppLogger extends ConsoleLogger {
  /** Crea la carpeta de logs si todavía no existe. */
  constructor() {
    super();
    mkdirSync(LOG_DIRECTORY, { recursive: true });
  }

  /**
   * Mensaje informativo.
   * @param message Mensaje.
   * @param optionalParams El último parámetro de texto es el contexto.
   */
  log(message: any, ...optionalParams: any[]): void {
    super.log.call(this, message, ...optionalParams);
    this.writeToFile('LOG', message, optionalParams);
  }

  /**
   * Error del servidor.
   * @param message Mensaje.
   * @param optionalParams Traza (opcional) y contexto.
   */
  error(message: any, ...optionalParams: any[]): void {
    super.error.call(this, message, ...optionalParams);
    this.writeToFile('ERROR', message, optionalParams);
  }

  /**
   * Advertencia.
   * @param message Mensaje.
   * @param optionalParams El último parámetro de texto es el contexto.
   */
  warn(message: any, ...optionalParams: any[]): void {
    super.warn.call(this, message, ...optionalParams);
    this.writeToFile('WARN', message, optionalParams);
  }

  /**
   * Mensaje de depuración.
   * @param message Mensaje.
   * @param optionalParams El último parámetro de texto es el contexto.
   */
  debug(message: any, ...optionalParams: any[]): void {
    super.debug.call(this, message, ...optionalParams);
    this.writeToFile('DEBUG', message, optionalParams);
  }

  /**
   * Mensaje con mucho detalle.
   * @param message Mensaje.
   * @param optionalParams El último parámetro de texto es el contexto.
   */
  verbose(message: any, ...optionalParams: any[]): void {
    super.verbose.call(this, message, ...optionalParams);
    this.writeToFile('VERBOSE', message, optionalParams);
  }

  /**
   * Agrega una línea al archivo de logs. Si falla, no tumba el servidor.
   * @param level Nivel del mensaje.
   * @param message Mensaje.
   * @param optionalParams Parámetros extra (el último texto es el contexto).
   */
  private writeToFile(level: string, message: unknown, optionalParams: unknown[]): void {
    const last = optionalParams[optionalParams.length - 1];
    const context = typeof last === 'string' ? last : 'App';
    const text = typeof message === 'string' ? message : JSON.stringify(message);
    const line = `${new Date().toISOString()} [${level}] [${context}] ${text}\n`;

    try {
      appendFileSync(LOG_FILE, line, 'utf8');
    } catch {
      // Si el archivo no se puede escribir, el log igual sale por consola.
    }
  }
}
