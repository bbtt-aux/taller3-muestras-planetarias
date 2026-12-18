import { Injectable } from '@nestjs/common';
import { buildSeedSamples } from './data/seed-samples';
import { Sample } from './models/sample.model';

/**
 * Guarda las muestras en memoria.
 *
 * Es la única clase que sabe *dónde* viven los datos. Si mañana se usa una
 * base de datos real, solo cambia esta clase y el resto del código sigue igual.
 * Los datos se pierden al reiniciar el servidor.
 */
@Injectable()
export class SamplesRepository {
  /** Almacén en memoria: id de la muestra → muestra. */
  private readonly samples = new Map<string, Sample>();

  /** Carga las muestras de ejemplo al crear el repositorio. */
  constructor() {
    buildSeedSamples().forEach((sample) => this.samples.set(sample.id, sample));
  }

  /**
   * Devuelve todas las muestras guardadas.
   * @returns Copia de la lista de muestras.
   */
  findAll(): Sample[] {
    return [...this.samples.values()];
  }

  /**
   * Busca una muestra por su id.
   * @param id Identificador de la muestra.
   * @returns La muestra, o `undefined` si no existe.
   */
  findById(id: string): Sample | undefined {
    return this.samples.get(id);
  }

  /**
   * Crea o reemplaza una muestra.
   * @param sample Muestra a guardar.
   * @returns La misma muestra guardada.
   */
  save(sample: Sample): Sample {
    this.samples.set(sample.id, sample);
    return sample;
  }

  /**
   * Elimina una muestra.
   * @param id Identificador de la muestra.
   * @returns `true` si existía y se borró.
   */
  delete(id: string): boolean {
    return this.samples.delete(id);
  }
}
