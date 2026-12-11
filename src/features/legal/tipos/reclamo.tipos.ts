/** Datos del padre o apoderado, obligatorios si el reclamante es menor. */
export interface Apoderado {
  nombre: string;
  documento: string;
  telefono: string;
  correo: string;
  domicilio: string;
}

/** Una hoja del Libro de Reclamaciones, con los campos del Anexo I. */
export interface DatosReclamo {
  nombre: string;
  tipoDocumento: string;
  numeroDocumento: string;
  correo: string;
  telefono: string;
  domicilio: string;
  respuestaPor: 'correo' | 'domicilio';
  menorDeEdad: boolean;
  apoderado?: Apoderado;
  tipoBien: 'producto' | 'servicio';
  descripcionBien: string;
  montoReclamado?: number;
  codigoPedido?: string;
  tipo: 'reclamo' | 'queja';
  detalle: string;
  pedido: string;
  // Sustituye a la firma del consumidor
  conformidad: true;
}

/**
 * La hoja ya registrada, tal como la devuelve el servidor. Vuelve entera
 * porque el consumidor tiene derecho a imprimir su copia, y una copia a la
 * que le falten campos no sirve de constancia.
 */
export interface ReclamoRegistrado {
  codigo: string;
  nombre: string;
  tipoDocumento: string;
  numeroDocumento: string;
  correo: string;
  telefono: string;
  domicilio: string;
  respuestaPor: string;
  menorDeEdad: boolean;
  apoderado: Apoderado | null;
  tipoBien: string;
  descripcionBien: string;
  montoReclamado: number | null;
  codigoPedido: string | null;
  tipo: string;
  detalle: string;
  pedido: string;
  venceEn: string;
  createdAt: string;
}
