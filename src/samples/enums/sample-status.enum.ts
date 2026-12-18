import { registerEnumType } from '@nestjs/graphql';

/**
 * Estados por los que pasa una muestra dentro de la base científica.
 *
 * El valor de cada miembro es igual a su nombre para que REST y GraphQL
 * usen exactamente el mismo texto (por ejemplo `"SCANNING"`).
 */
export enum SampleStatus {
  /** Recién recolectada y aislada por seguridad. */
  QUARANTINED = 'QUARANTINED',
  /** Se está analizando en el laboratorio. */
  SCANNING = 'SCANNING',
  /** Análisis terminado y registrada en el catálogo. */
  CATALOGED = 'CATALOGED',
  /** Retirada del inventario (destruida o descartada). */
  DECOMMISSIONED = 'DECOMMISSIONED',
}

registerEnumType(SampleStatus, {
  name: 'SampleStatus',
  description: 'Estado actual de la muestra',
});
