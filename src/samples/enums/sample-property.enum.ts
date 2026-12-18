import { registerEnumType } from '@nestjs/graphql';

/**
 * Propiedades que los sensores pueden detectar en una muestra.
 * Una muestra puede tener varias a la vez (o ninguna).
 */
export enum SampleProperty {
  /** Emite radiación. */
  RADIOACTIVE = 'RADIOACTIVE',
  /** Contiene compuestos orgánicos o señales de vida. */
  ORGANIC = 'ORGANIC',
  /** Tiene estructura cristalina. */
  CRYSTALLINE = 'CRYSTALLINE',
  /** Se evapora o reacciona con facilidad. */
  VOLATILE = 'VOLATILE',
}

registerEnumType(SampleProperty, {
  name: 'SampleProperty',
  description: 'Propiedad detectada en la muestra',
});
