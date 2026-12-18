import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleProperty } from '../enums/sample-property.enum';
import { SampleStatus } from '../enums/sample-status.enum';
import { Sample } from '../models/sample.model';

/**
 * Crea las muestras de ejemplo con las que arranca el servidor,
 * para que la interfaz web no aparezca vacía.
 *
 * Los ids son fijos para poder probar los endpoints copiándolos del README.
 *
 * @returns Lista de muestras de ejemplo.
 */
export function buildSeedSamples(): Sample[] {
  const now = new Date();

  return [
    {
      id: '3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e01',
      title: 'Fragmento de basalto vitrificado',
      description: 'Roca volcánica con superficie de vidrio, hallada en el borde del cráter.',
      status: SampleStatus.CATALOGED,
      properties: [SampleProperty.CRYSTALLINE],
      collectedAt: '2026-11-02',
      sector: ExplorationSector.CRATER_NORTE,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e02',
      title: 'Colonia de micelio bioluminiscente',
      description: 'Red de filamentos que emite luz azul. Libera esporas al contacto.',
      status: SampleStatus.QUARANTINED,
      properties: [SampleProperty.ORGANIC, SampleProperty.VOLATILE],
      collectedAt: '2026-11-20',
      sector: ExplorationSector.SUBSUELO_ALPHA,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e03',
      title: 'Geoda de uraninita',
      description: 'Geoda con cristales oscuros que superan el umbral de radiación permitido.',
      status: SampleStatus.SCANNING,
      properties: [SampleProperty.RADIOACTIVE, SampleProperty.CRYSTALLINE],
      collectedAt: '2026-12-01',
      sector: ExplorationSector.ZONA_ABISAL,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e04',
      title: 'Núcleo de hielo metánico',
      description: 'Bloque de hielo con metano atrapado. Se sublimó durante el transporte.',
      status: SampleStatus.DECOMMISSIONED,
      properties: [SampleProperty.VOLATILE],
      collectedAt: '2026-10-15',
      sector: ExplorationSector.CRATER_NORTE,
      createdAt: now,
      updatedAt: now,
    },
  ];
}
