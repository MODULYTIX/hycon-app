import { peticion } from '@/shared/utilidades/cliente-http';
import type { DatosReclamo, ReclamoRegistrado } from '@/features/legal/tipos/reclamo.tipos';

const BASE = '/api/v1/reclamos';

/** Registra una hoja en el Libro de Reclamaciones. No necesita cuenta. */
export const registrarReclamoApi = (datos: DatosReclamo) =>
  peticion<{ reclamo: ReclamoRegistrado }>(BASE, { metodo: 'POST', cuerpo: datos }).then(
    (r) => r.reclamo
  );
