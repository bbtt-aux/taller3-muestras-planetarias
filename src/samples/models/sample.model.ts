import { Field, ID, ObjectType } from '@nestjs/graphql';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleProperty } from '../enums/sample-property.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Muestra geológica o anomalía biológica registrada por la base.
 *
 * La misma clase sirve como tipo de GraphQL (gracias a `@ObjectType`)
 * y como forma de la respuesta JSON de la API REST.
 */
@ObjectType({ description: 'Muestra geológica o anomalía biológica catalogada' })
export class Sample {
  /** Identificador único (UUID v4). */
  @Field(() => ID, { description: 'Identificador único (UUID)' })
  id: string;

  /** Nombre corto de la muestra. */
  @Field({ description: 'Título de la muestra' })
  title: string;

  /** Detalle de lo que se encontró. */
  @Field({ description: 'Descripción de la muestra' })
  description: string;

  /** Estado actual dentro del proceso de análisis. */
  @Field(() => SampleStatus, { description: 'Estado actual' })
  status: SampleStatus;

  /** Propiedades detectadas por los sensores. */
  @Field(() => [SampleProperty], { description: 'Propiedades detectadas' })
  properties: SampleProperty[];

  /** Fecha de recolección con formato AAAA-MM-DD. */
  @Field({ description: 'Fecha de recolección (AAAA-MM-DD)' })
  collectedAt: string;

  /** Sector o bioma donde se recolectó. */
  @Field(() => ExplorationSector, { description: 'Sector o bioma de exploración' })
  sector: ExplorationSector;

  /** Momento en que se registró en el sistema. */
  @Field({ description: 'Fecha de creación del registro' })
  createdAt: Date;

  /** Momento de la última modificación. */
  @Field({ description: 'Fecha de la última edición del registro' })
  updatedAt: Date;
}
