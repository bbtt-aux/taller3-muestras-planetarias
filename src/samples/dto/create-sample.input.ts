import { Field, InputType } from '@nestjs/graphql';
import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleProperty } from '../enums/sample-property.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Datos necesarios para registrar una muestra nueva.
 *
 * Se usa en las dos APIs:
 * - REST: como cuerpo (`body`) de `POST /api/samples`.
 * - GraphQL: como `input` de la mutación `createSample`.
 *
 * Las validaciones de `class-validator` se ejecutan en ambos casos gracias
 * al `ValidationPipe` global.
 */
@InputType({ description: 'Datos para registrar una muestra nueva' })
export class CreateSampleInput {
  /** Título de la muestra (obligatorio, máximo 120 caracteres). */
  @Field()
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(120, { message: 'El título no puede pasar de 120 caracteres' })
  title: string;

  /** Descripción de la muestra (obligatoria, máximo 1000 caracteres). */
  @Field()
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(1000, { message: 'La descripción no puede pasar de 1000 caracteres' })
  description: string;

  /** Estado inicial. Si no se envía, la muestra entra en cuarentena. */
  @Field(() => SampleStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SampleStatus, { message: 'El estado no es válido' })
  status?: SampleStatus;

  /** Propiedades detectadas (sin repetir). Puede ser una lista vacía. */
  @Field(() => [SampleProperty])
  @IsArray({ message: 'Las propiedades deben ser una lista' })
  @ArrayUnique({ message: 'Las propiedades no se pueden repetir' })
  @IsEnum(SampleProperty, { each: true, message: 'Hay una propiedad que no es válida' })
  properties: SampleProperty[];

  /** Fecha de recolección en formato ISO (por ejemplo `2026-12-10`). */
  @Field({ description: 'Fecha de recolección (AAAA-MM-DD)' })
  @IsDateString({ strict: true }, { message: 'La fecha de recolección debe tener formato AAAA-MM-DD' })
  collectedAt: string;

  /** Sector o bioma de exploración. */
  @Field(() => ExplorationSector)
  @IsEnum(ExplorationSector, { message: 'El sector no es válido' })
  sector: ExplorationSector;
}
