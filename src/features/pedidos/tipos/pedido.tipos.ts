// Espejo de lo que devuelve el backend en /api/v1/orders
export type MetodoPago = 'tarjeta' | 'yape' | 'whatsapp';

/** Si la linea todavia admite devolucion. Solo la traen los cursos */
export interface DevolucionDeLinea {
  devolvible: boolean;
  motivo: string | null;
  explicacion: string;
}

export interface LineaPedido {
  tipo: 'producto' | 'curso';
  nombre: string;
  cantidad: number;
  precio: number;
  total: number;
  devolucion: DevolucionDeLinea | null;
}

/** Comprobante que pide el cliente. La factura necesita RUC y razon social. */
export interface Comprobante {
  tipo: 'boleta' | 'factura';
  ruc?: string;
  razonSocial?: string;
}

export interface Pedido {
  uuid: string;
  // Codigo corto que ve el cliente, por ejemplo PED-0192F0
  codigo: string;
  estadoPago: 'pagado' | 'pendiente';
  metodoPago: MetodoPago;
  subtotal: number;
  descuento: number;
  total: number;
  createdAt: string;
  comprobante: { tipo: string; ruc: string | null; razonSocial: string | null };
  items: LineaPedido[];
}

// Lo unico que se envia al comprar: el precio lo calcula el servidor
export interface ItemPedido {
  tipo: 'producto' | 'curso';
  uuid: string;
  cantidad: number;
}
