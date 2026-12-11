import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import Modal from '@/shared/ui/organismos/Modal';
import { crearPedidoApi } from '@/features/pedidos/servicios/pedidos.api';
import { formatearPrecio } from '@/shared/utilidades/formato';
import { RUTAS } from '@/app/rutas/rutas';
import type { ItemPedido, Pedido } from '@/features/pedidos/tipos/pedido.tipos';
import { EMPRESA, enlaceWhatsapp } from '@/features/legal/datos-empresa';

const ID_TITULO = 'titulo-modal-pago';

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  total: number;
  items: ItemPedido[];
  // Se avisa al carrito para que se vacie cuando la compra queda registrada
  onPagado: (pedido: Pedido) => void;
}

/**
 * Cierre de la compra. Mientras no haya pasarela el unico metodo es coordinar
 * por WhatsApp: el pedido queda registrado y pendiente de cobro, y se confirma
 * cuando el dinero entra de verdad. Pedir datos de tarjeta sin cobrar nada
 * prometia un pago que no existia.
 */
export default function ModalPago({ abierto, onCerrar, total, items, onPagado }: Props) {
  const [procesando, setProcesando] = useState(false);
  const [errorPago, setErrorPago] = useState<string | null>(null);
  const [pedido, setPedido] = useState<Pedido | null>(null);

  // Cada vez que se abre, la pantalla empieza limpia
  useEffect(() => {
    if (!abierto) return;
    setErrorPago(null);
    setPedido(null);
    setProcesando(false);
  }, [abierto]);

  const confirmar = async () => {
    if (procesando) return;
    setProcesando(true);
    setErrorPago(null);
    try {
      const guardado = await crearPedidoApi('whatsapp', items);
      setPedido(guardado);
      onPagado(guardado);
    } catch (fallo: unknown) {
      setErrorPago(fallo instanceof Error ? fallo.message : 'No se pudo registrar el pedido');
    } finally {
      setProcesando(false);
    }
  };

  const mensajeWhatsapp = pedido
    ? enlaceWhatsapp(
        `Hola Hycon, acabo de registrar el pedido ${pedido.codigo} por ${formatearPrecio(pedido.total)}.`
      )
    : '';

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} idTitulo={ID_TITULO} ancho="max-w-[520px]">
      {pedido ? (
        <div className="px-6 py-8 text-center sm:px-8">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-hy-10 text-primary">
            <Icon icon="solar:check-circle-bold" width="40" height="40" aria-hidden />
          </span>

          <h2 id={ID_TITULO} className="mt-5 text-[21px] font-semibold text-g-90">
            Pedido registrado
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-g-50">
            Te escribimos por WhatsApp para coordinar el pago y el envío.
          </p>

          <dl className="mt-6 divide-y divide-g-20 border-y border-g-20 text-[14px]">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-g-50">Pedido</dt>
              <dd className="font-semibold tabular-nums text-g-90">{pedido.codigo}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-g-50">Total</dt>
              <dd className="font-semibold tabular-nums text-primary">
                {formatearPrecio(pedido.total)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-g-50">Estado</dt>
              <dd className="text-g-80">Pendiente de pago</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2">
            <a
              href={mensajeWhatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-[14px] font-medium text-white transition-colors hover:bg-marca-oscuro"
            >
              <Icon icon="ic:baseline-whatsapp" width="18" height="18" aria-hidden />
              Escribir por WhatsApp
            </a>
            <Link
              to={RUTAS.historial}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-g-30 text-[14px] font-medium text-g-70 transition-colors hover:border-primary hover:text-primary"
            >
              Ver mis compras
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <div className="border-b border-g-20 px-4 py-4 sm:px-6">
            <h2 id={ID_TITULO} className="text-[17px] font-semibold text-g-90">
              Confirmar pedido
            </h2>
            <p className="mt-1 flex items-center justify-between gap-4 text-[13px] text-g-50">
              <span>Total a pagar</span>
              <span className="text-[19px] font-semibold tabular-nums text-primary">
                {formatearPrecio(total)}
              </span>
            </p>
          </div>

          <div className="px-4 py-5 sm:px-6">
            <div className="rounded-lg bg-g-5 px-5 py-6 text-center">
              <Icon
                icon="ic:baseline-whatsapp"
                width="34"
                height="34"
                aria-hidden
                className="mx-auto text-primary"
              />
              <p className="mt-3 text-[13.5px] leading-relaxed text-g-60">
                Guardamos tu pedido y te escribimos al {EMPRESA.telefono} para coordinar el pago y
                la agencia de envío. No se te cobra nada ahora.
              </p>
            </div>

            {errorPago && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-700"
              >
                {errorPago}
              </p>
            )}

            <button
              type="button"
              onClick={() => void confirmar()}
              disabled={procesando}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-[15px] font-medium text-white transition-colors hover:bg-marca-oscuro disabled:opacity-70"
            >
              {procesando ? (
                <>
                  <span
                    aria-hidden
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  />
                  Registrando el pedido...
                </>
              ) : (
                'Confirmar pedido'
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] text-g-50">
              <Icon icon="solar:shield-check-linear" width="14" height="14" aria-hidden />
              No pedimos datos de tarjeta en este paso
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
