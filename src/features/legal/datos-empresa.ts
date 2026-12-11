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
  telefono: '902 665 565',
  whatsapp: 'https://wa.me/51902665565',
  // Dias calendario para resolver un reclamo. INDECOPI fija 15 dias habiles
  // como maximo; se puede prometer menos, nunca mas.
  diasRespuestaReclamo: 15,
  // Dias para devolver un producto fisico sin usar
  diasDevolucionProducto: 7,
} as const;

export const hayDatosPendientes = (): boolean =>
  Object.values(EMPRESA).some((valor) => valor === 'PENDIENTE');
