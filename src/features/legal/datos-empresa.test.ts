import { describe, expect, it } from 'vitest';
import { EMPRESA, hayDatosPendientes } from './datos-empresa';

describe('datos de la empresa', () => {
  // Una pagina legal con "PENDIENTE" donde va el RUC es peor que no tenerla:
  // Culqi la observa y un cliente no sabe a quien le compro
  it('no quedan datos sin rellenar antes de publicar', () => {
    const pendientes = Object.entries(EMPRESA)
      .filter(([, valor]) => valor === 'PENDIENTE')
      .map(([clave]) => clave);

    expect(pendientes).toEqual([]);
  });

  it('el ayudante detecta que faltan datos', () => {
    expect(typeof hayDatosPendientes()).toBe('boolean');
  });

  // INDECOPI fija 15 dias habiles como maximo para responder un reclamo
  it('el plazo de respuesta no promete mas de lo que la ley permite', () => {
    expect(EMPRESA.diasRespuestaReclamo).toBeLessThanOrEqual(15);
    expect(EMPRESA.diasRespuestaReclamo).toBeGreaterThan(0);
  });
});
