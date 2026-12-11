import type { ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import { RUTAS } from '@/app/rutas/rutas';

interface Props {
  titulo: string;
  // Fecha de la ultima revision, en ISO. Una pagina legal sin fecha no sirve
  actualizado: string;
  children: ReactNode;
}

/** Columna de lectura para las paginas legales: texto largo y nada mas. */
export default function PlantillaLegal({ titulo, actualizado, children }: Props) {
  const fecha = new Date(actualizado).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="hy-contenedor [--hy-ancho-contenedor:760px] py-10 sm:py-14">
      <nav
        aria-label="Ruta de navegación"
        className="flex items-center gap-1.5 text-[13px] text-g-50"
      >
        <Link to={RUTAS.home} className="hover:text-primary">
          Inicio
        </Link>
        <Icon icon="solar:alt-arrow-right-linear" width="14" aria-hidden />
        <span aria-current="page" className="text-g-70">
          {titulo}
        </span>
      </nav>

      <h1 className="mt-4 font-serif text-[27px] font-semibold tracking-tight text-g-90 sm:text-[34px]">
        {titulo}
      </h1>
      <p className="mt-2 text-[13px] text-g-50">Última actualización: {fecha}</p>

      <div className="mt-8 space-y-7 text-[15px] leading-relaxed text-g-70">{children}</div>
    </div>
  );
}

/** Un apartado numerado del documento. */
export function Apartado({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h2 className="text-[17px] font-semibold text-g-90">{titulo}</h2>
      {children}
    </section>
  );
}
