import { registerEnumType } from '@nestjs/graphql';

/**
 * Sectores o biomas del planeta donde se recolectan las muestras.
 */
export enum ExplorationSector {
  /** Cráter Norte. */
  CRATER_NORTE = 'CRATER_NORTE',
  /** Subsuelo Alpha. */
  SUBSUELO_ALPHA = 'SUBSUELO_ALPHA',
  /** Zona Abisal. */
  ZONA_ABISAL = 'ZONA_ABISAL',
}

registerEnumType(ExplorationSector, {
  name: 'ExplorationSector',
  description: 'Sector o bioma de exploración donde se recolectó la muestra',
});
