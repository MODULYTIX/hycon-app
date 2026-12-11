import { EMPRESA } from '@/features/legal/datos-empresa';
import type { ReclamoRegistrado } from '@/features/legal/tipos/reclamo.tipos';

const fechaCorta = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });

const monto = (valor: number | null) => (valor === null ? 'No indica' : `S/ ${valor.toFixed(2)}`);

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-[12px] uppercase tracking-wide text-g-50">{etiqueta}</dt>
      <dd className="text-[14px] text-g-90">{valor}</dd>
    </div>
  );
}

function Seccion({ numero, titulo, children }: { numero: number; titulo: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-g-20 pt-4">
      <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-g-70">
        {numero}. {titulo}
      </h3>
      {children}
    </section>
  );
}

/**
 * La hoja registrada, para leerla e imprimirla. El reglamento da derecho al
 * consumidor a quedarse con una copia, asi que lleva todos los campos y los
 * datos del proveedor, no solo el numero.
 */
export default function HojaReclamacion({ reclamo }: { reclamo: ReclamoRegistrado }) {
  const esQueja = reclamo.tipo === 'queja';

  return (
    <article className="hoja-reclamacion space-y-5 rounded-xl border border-g-20 bg-white p-5 text-left sm:p-7">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-wide text-g-70">
            Hoja de {esQueja ? 'Queja' : 'Reclamación'}
          </p>
          <p className="font-serif text-[22px] font-semibold text-g-90">{reclamo.codigo}</p>
        </div>
        <p className="text-[13px] text-g-50">Fecha: {fechaCorta(reclamo.createdAt)}</p>
      </header>

      <div className="rounded-lg bg-g-5 p-3 text-[13px] leading-relaxed text-g-70">
        <p className="font-medium text-g-90">{EMPRESA.razonSocial}</p>
        <p>
          RUC {EMPRESA.ruc} · {EMPRESA.direccionFiscal}
        </p>
      </div>

      <Seccion numero={1} titulo="Identificación del consumidor">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Dato etiqueta="Nombre" valor={reclamo.nombre} />
          <Dato
            etiqueta="Documento"
            valor={`${reclamo.tipoDocumento} ${reclamo.numeroDocumento}`}
          />
          <Dato etiqueta="Correo" valor={reclamo.correo} />
          <Dato etiqueta="Teléfono" valor={reclamo.telefono} />
          <Dato etiqueta="Domicilio" valor={reclamo.domicilio} />
          <Dato
            etiqueta="Responder por"
            valor={reclamo.respuestaPor === 'domicilio' ? 'Carta al domicilio' : 'Correo electrónico'}
          />
        </dl>

        {reclamo.apoderado && (
          <dl className="mt-4 grid gap-3 rounded-lg bg-g-5 p-3 sm:grid-cols-2">
            <Dato etiqueta="Apoderado" valor={reclamo.apoderado.nombre} />
            <Dato etiqueta="Documento del apoderado" valor={reclamo.apoderado.documento} />
            <Dato etiqueta="Correo del apoderado" valor={reclamo.apoderado.correo} />
            <Dato etiqueta="Teléfono del apoderado" valor={reclamo.apoderado.telefono} />
            <Dato etiqueta="Domicilio del apoderado" valor={reclamo.apoderado.domicilio} />
          </dl>
        )}
      </Seccion>

      <Seccion numero={2} titulo="Identificación del bien contratado">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Dato etiqueta="Tipo" valor={reclamo.tipoBien === 'servicio' ? 'Servicio' : 'Producto'} />
          <Dato etiqueta="Monto reclamado" valor={monto(reclamo.montoReclamado)} />
          <Dato etiqueta="Descripción" valor={reclamo.descripcionBien} />
          <Dato etiqueta="Pedido relacionado" valor={reclamo.codigoPedido ?? 'No indica'} />
        </dl>
      </Seccion>

      <Seccion numero={3} titulo={esQueja ? 'Detalle de la queja' : 'Detalle de la reclamación'}>
        <p className="whitespace-pre-line text-[14px] leading-relaxed text-g-90">
          {reclamo.detalle}
        </p>
      </Seccion>

      <Seccion numero={4} titulo="Pedido del consumidor">
        <p className="whitespace-pre-line text-[14px] leading-relaxed text-g-90">
          {reclamo.pedido}
        </p>
      </Seccion>

      <Seccion numero={5} titulo="Acciones adoptadas por el proveedor">
        <p className="text-[14px] text-g-50">
          Pendiente. Te responderemos a más tardar el {fechaCorta(reclamo.venceEn)}.
        </p>
      </Seccion>

      <p className="border-t border-g-20 pt-4 text-[12px] leading-relaxed text-g-50">
        El consumidor declaró estar conforme con los términos de esta hoja al registrarla, lo que
        sustituye a su firma en el Libro de Reclamaciones virtual. La reclamación no es una denuncia
        ni impide acudir al Indecopi.
      </p>
    </article>
  );
}
