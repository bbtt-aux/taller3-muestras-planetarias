import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesRepository } from './samples.repository';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

/**
 * Módulo de muestras: agrupa la API REST, la API GraphQL,
 * la lógica de negocio y el almacenamiento.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesRepository, SamplesService, SamplesResolver],
})
export class SamplesModule {}
