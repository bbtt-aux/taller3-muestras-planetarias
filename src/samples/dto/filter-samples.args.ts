import { ArgsType, Field } from '@nestjs/graphql';
import { IsEnum, IsOptional } from 'class-validator';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Filtros opcionales para listar muestras.
 *
 * - REST: llegan como query params, por ejemplo `GET /api/samples?status=SCANNING`.
 * - GraphQL: llegan como argumentos de la consulta `samples(status: SCANNING)`.
 */
@ArgsType()
export class FilterSamplesArgs {
  /** Devuelve solo las muestras con este estado. */
  @Field(() => SampleStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SampleStatus, { message: 'El estado del filtro no es válido' })
  status?: SampleStatus;

  /** Devuelve solo las muestras de este sector. */
  @Field(() => ExplorationSector, { nullable: true })
  @IsOptional()
  @IsEnum(ExplorationSector, { message: 'El sector del filtro no es válido' })
  sector?: ExplorationSector;
}
