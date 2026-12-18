import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Audit } from '../common/decorators/audit.decorator';
import { CreateSampleInput } from './dto/create-sample.input';
import { FilterSamplesArgs } from './dto/filter-samples.args';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './models/sample.model';
import { SamplesService } from './samples.service';

/**
 * API GraphQL de muestras, disponible en `/graphql`.
 *
 * Expone las mismas operaciones que la API REST y usa el mismo servicio.
 */
@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Consulta `samples`: lista las muestras.
   * @param filters Filtros opcionales `status` y `sector`.
   * @returns Lista de muestras.
   */
  @Query(() => [Sample], { name: 'samples', description: 'Lista las muestras (con filtros opcionales)' })
  findAll(@Args() filters: FilterSamplesArgs): Sample[] {
    return this.samplesService.findAll(filters);
  }

  /**
   * Consulta `sample`: busca una muestra por id.
   * @param id UUID de la muestra.
   * @returns La muestra encontrada.
   */
  @Query(() => Sample, { name: 'sample', description: 'Busca una muestra por id' })
  findOne(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Mutación `createSample`: registra una muestra.
   * @param input Datos de la muestra.
   * @returns La muestra creada.
   */
  @Mutation(() => Sample, { description: 'Registra una muestra nueva' })
  @Audit('CREAR_MUESTRA')
  createSample(@Args('input') input: CreateSampleInput): Sample {
    return this.samplesService.create(input);
  }

  /**
   * Mutación `updateSample`: edita una muestra.
   * @param id UUID de la muestra.
   * @param input Campos a modificar.
   * @returns La muestra actualizada.
   */
  @Mutation(() => Sample, { description: 'Edita una muestra existente' })
  @Audit('EDITAR_MUESTRA')
  updateSample(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  /**
   * Mutación `removeSample`: elimina una muestra.
   * @param id UUID de la muestra.
   * @returns La muestra eliminada.
   */
  @Mutation(() => Sample, { description: 'Elimina una muestra y la devuelve' })
  @Audit('ELIMINAR_MUESTRA')
  removeSample(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
