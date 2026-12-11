import { describe, expect, it } from 'vitest';
import { camposPendientes, EMPRESA } from './datos-empresa';

describe('datos de la empresa', () => {
  // Una pagina legal con "PENDIENTE" donde va el RUC es peor que no tenerla:
  // Culqi la observa y un cliente no sabe a quien le compro
  it('no quedan datos sin rellenar antes de publicar', () => {
    expect(camposPendientes()).toEqual([]);
  });

  it('el ayudante devuelve la lista de lo que falta', () => {
    expect(Array.isArray(camposPendientes())).toBe(true);
  });

  // INDECOPI fija 15 dias habiles como maximo para responder un reclamo
  it('el plazo de respuesta no promete mas de lo que la ley permite', () => {
    expect(EMPRESA.diasRespuestaReclamo).toBeLessThanOrEqual(15);
    expect(EMPRESA.diasRespuestaReclamo).toBeGreaterThan(0);
  });
});
