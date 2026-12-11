import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import { RUTAS } from '@/app/rutas/rutas';

// Que ya vio el aviso. No guarda nada de la persona, solo que no hay que repetirlo
const CLAVE_AVISO = 'hycon.avisoCookies';

const yaVisto = (): boolean => {
  try {
    return window.localStorage.getItem(CLAVE_AVISO) === 'visto';
  } catch {
    // Sin almacenamiento el aviso sale cada vez; es preferible a romper la pagina
    return false;
  }
};

/**
 * Aviso de cookies. No es un muro de consentimiento: las unicas cookies que
 * ponemos son las de sesion, que son necesarias y no se pueden rechazar sin
 * romper el acceso. Por eso informa y enlaza, en vez de pedir un permiso que
 * no se podria respetar.
 */
export default function AvisoCookies() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!yaVisto()) setVisible(true);
  }, []);

  const cerrar = () => {
    try {
      window.localStorage.setItem(CLAVE_AVISO, 'visto');
    } catch {
      // Si no se puede recordar, al menos se cierra ahora
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-g-20 bg-white p-4 shadow-[0_-8px_30px_rgba(28,58,57,0.12)]"
    >
      <div className="hy-contenedor [--hy-ancho-contenedor:1040px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13.5px] leading-relaxed text-g-70">
          Usamos cookies necesarias para mantener tu sesión y tu carrito. No usamos cookies de
          publicidad ni de seguimiento.{' '}
          <Link to={RUTAS.cookies} className="font-medium text-primary hover:underline">
            Política de Cookies
          </Link>
        </p>

        <button
          type="button"
          onClick={cerrar}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[13.5px] font-medium text-white transition-opacity hover:opacity-90"
        >
          <Icon icon="solar:check-circle-linear" width="17" height="17" aria-hidden />
          Entendido
        </button>
      </div>
    </div>
  );
}
