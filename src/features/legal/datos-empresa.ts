/**
 * Datos de la empresa que aparecen en las paginas legales y en el Libro de
 * Reclamaciones. Estan en un solo sitio porque los exige INDECOPI y tienen que
 * decir lo mismo en todas partes.
 *
 * Lo que vale PENDIENTE hay que rellenarlo antes de publicar: una prueba falla
 * mientras quede alguno, para que no se despliegue una pagina legal a medias.
 */
export const EMPRESA = {
  nombreComercial: 'Hycon',
  razonSocial: 'H & Y Consultores y Ejecutores Sociedad Anonima Cerrada',
  ruc: '20610472398',
  direccionFiscal: 'Av. Venezuela Nro. 132, Arequipa, Arequipa, Peru',
  correo: 'info@hycon.lat',
  telefono: '987 704 197',
  whatsapp: 'https://wa.me/51987704197',
  // Dias habiles para responder un reclamo. La Ley 31435 fija 15 habiles
  // improrrogables como maximo; se puede prometer menos, nunca mas.
  diasRespuestaReclamo: 15,
  // Dias para devolver un producto fisico sin usar
  diasDevolucionProducto: 7,
} as const;

/** Que datos siguen sin rellenar. Vacio quiere decir listo para publicar. */
export const camposPendientes = (): string[] =>
  Object.entries(EMPRESA)
    .filter(([, valor]) => String(valor) === 'PENDIENTE')
    .map(([clave]) => clave);

/** Enlace de WhatsApp, con un mensaje ya escrito si se le pasa uno. */
export const enlaceWhatsapp = (mensaje?: string): string =>
  mensaje ? `${EMPRESA.whatsapp}?text=${encodeURIComponent(mensaje)}` : EMPRESA.whatsapp;
