/**
 * Texto y version del consentimiento de datos personales.
 *
 * La version viaja con cada aceptacion porque la Ley 29733 pone en la empresa
 * la carga de probar que alguien consintio: hay que poder decir tambien QUE
 * texto acepto. Al cambiar el texto se sube la version, nunca se reescribe.
 */
export const VERSION_CONSENTIMIENTO = 'v1';

/** Lo que acepta quien crea una cuenta o pide una cotizacion. */
export const TEXTO_CONSENTIMIENTO =
  'Autorizo el tratamiento de mis datos personales para atender mi pedido o mi consulta, segun la Política de Privacidad.';
