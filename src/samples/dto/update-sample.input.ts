import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleInput } from './create-sample.input';

/**
 * Datos para editar una muestra.
 *
 * `PartialType` copia todos los campos de {@link CreateSampleInput} con sus
 * validaciones, pero los vuelve opcionales: solo se cambia lo que se envía.
 * Se usa en `PATCH /api/samples/:id` y en la mutación `updateSample`.
 */
@InputType({ description: 'Datos para editar una muestra (todos opcionales)' })
export class UpdateSampleInput extends PartialType(CreateSampleInput) {}
