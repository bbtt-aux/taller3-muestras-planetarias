import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateSampleInput } from './dto/create-sample.input';
import { FilterSamplesArgs } from './dto/filter-samples.args';
import { UpdateSampleInput } from './dto/update-sample.input';
import { SampleStatus } from './enums/sample-status.enum';
import { Sample } from './models/sample.model';
import { SamplesRepository } from './samples.repository';

/**
 * Lógica de negocio de las muestras (el CRUD).
 *
 * El controlador REST y el resolver GraphQL llaman a este mismo servicio,
 * así que las reglas se escriben una sola vez.
 *
 * Fíjate que aquí **no hay logs**: registrar peticiones, auditar cambios y
 * manejar errores son responsabilidades transversales que se resuelven con
 * AOP (ver `src/common`).
 */
@Injectable()
export class SamplesService {
  constructor(private readonly repository: SamplesRepository) {}

  /**
   * Lista las muestras, opcionalmente filtradas por estado y/o sector.
   * @param filters Filtros opcionales.
   * @returns Muestras que cumplen los filtros.
   */
  findAll(filters: FilterSamplesArgs = {}): Sample[] {
    return this.repository
      .findAll()
      .filter((sample) => !filters.status || sample.status === filters.status)
      .filter((sample) => !filters.sector || sample.sector === filters.sector);
  }

  /**
   * Busca una muestra por id.
   * @param id Identificador de la muestra.
   * @returns La muestra encontrada.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  findOne(id: string): Sample {
    const sample = this.repository.findById(id);
    if (!sample) {
      throw new NotFoundException(`No existe una muestra con id "${id}"`);
    }
    return sample;
  }

  /**
   * Registra una muestra nueva. Si no se indica estado, entra en cuarentena.
   * @param input Datos de la muestra.
   * @returns La muestra creada, con su id y fechas de registro.
   */
  create(input: CreateSampleInput): Sample {
    const now = new Date();
    const sample: Sample = {
      id: randomUUID(),
      title: input.title.trim(),
      description: input.description.trim(),
      status: input.status ?? SampleStatus.QUARANTINED,
      properties: [...new Set(input.properties)],
      collectedAt: toDateOnly(input.collectedAt),
      sector: input.sector,
      createdAt: now,
      updatedAt: now,
    };
    return this.repository.save(sample);
  }

  /**
   * Edita una muestra. Solo cambia los campos que vienen en `input`.
   * @param id Identificador de la muestra.
   * @param input Campos a modificar.
   * @returns La muestra actualizada.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  update(id: string, input: UpdateSampleInput): Sample {
    const current = this.findOne(id);
    const changes = removeEmptyFields(input);
    const updated: Sample = {
      ...current,
      ...changes,
      title: changes.title?.trim() ?? current.title,
      description: changes.description?.trim() ?? current.description,
      properties: changes.properties ? [...new Set(changes.properties)] : current.properties,
      collectedAt: changes.collectedAt ? toDateOnly(changes.collectedAt) : current.collectedAt,
      updatedAt: new Date(),
    };
    return this.repository.save(updated);
  }

  /**
   * Elimina una muestra.
   * @param id Identificador de la muestra.
   * @returns La muestra que se eliminó.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  remove(id: string): Sample {
    const sample = this.findOne(id);
    this.repository.delete(id);
    return sample;
  }
}

/**
 * Recorta una fecha ISO a solo AAAA-MM-DD (quita la hora si viene).
 * @param isoDate Fecha en formato ISO.
 * @returns Fecha sin hora.
 */
function toDateOnly(isoDate: string): string {
  return isoDate.slice(0, 10);
}

/**
 * Quita los campos `undefined` o `null`, para que una edición parcial no
 * borre datos que el cliente no envió.
 * @param input Objeto con los cambios.
 * @returns Copia del objeto solo con los campos que tienen valor.
 */
function removeEmptyFields<T extends object>(input: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined && value !== null),
  ) as Partial<T>;
}
