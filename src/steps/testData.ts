import type { IWorld } from '@wdio/cucumber-framework';

/**
 * Datos que comparten los steps de un mismo escenario. Cucumber crea un World nuevo en cada escenario.
 */
export interface testData extends IWorld {
  /** Nombre del producto que se abrió desde el catálogo. */
  selectedProductName?: string;
}
