import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { Audit } from '../common/decorators/audit.decorator';
import { CreateSampleInput } from './dto/create-sample.input';
import { FilterSamplesArgs } from './dto/filter-samples.args';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './models/sample.model';
import { SamplesService } from './samples.service';

/**
 * API REST de muestras. Todas las rutas cuelgan de `/api/samples`.
 *
 * El controlador solo traduce HTTP ↔ servicio. Los logs, la auditoría,
 * la validación y el manejo de errores los aplican los aspectos (AOP).
 */
@Controller('samples')
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * `GET /api/samples` — Lista las muestras.
   * @param filters Filtros opcionales `?status=` y `?sector=`.
   * @returns Lista de muestras.
   */
  @Get()
  findAll(@Query() filters: FilterSamplesArgs): Sample[] {
    return this.samplesService.findAll(filters);
  }

  /**
   * `GET /api/samples/:id` — Consulta una muestra.
   * @param id UUID de la muestra.
   * @returns La muestra encontrada (404 si no existe).
   */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * `POST /api/samples` — Registra una muestra.
   * @param input Datos de la muestra (validados).
   * @returns La muestra creada (201).
   */
  @Post()
  @Audit('CREAR_MUESTRA')
  create(@Body() input: CreateSampleInput): Sample {
    return this.samplesService.create(input);
  }

  /**
   * `PATCH /api/samples/:id` — Edita una muestra (solo los campos enviados).
   * @param id UUID de la muestra.
   * @param input Campos a modificar.
   * @returns La muestra actualizada.
   */
  @Patch(':id')
  @Audit('EDITAR_MUESTRA')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() input: UpdateSampleInput): Sample {
    return this.samplesService.update(id, input);
  }

  /**
   * `DELETE /api/samples/:id` — Elimina una muestra.
   * @param id UUID de la muestra.
   * @returns La muestra eliminada.
   */
  @Delete(':id')
  @Audit('ELIMINAR_MUESTRA')
  remove(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
