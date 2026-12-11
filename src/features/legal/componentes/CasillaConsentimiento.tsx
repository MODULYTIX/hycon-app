import { RUTAS } from '@/app/rutas/rutas';
import TextoError from '@/shared/ui/atomos/TextoError';

interface Props {
  id: string;
  marcada: boolean;
  onCambiar: (marcada: boolean) => void;
  error?: string;
}

/**
 * Consentimiento de datos personales. Nace desmarcada a proposito: la Ley 29733
 * pide un consentimiento expreso e inequivoco, y una casilla ya marcada no lo es.
 */
export default function CasillaConsentimiento({ id, marcada, onCambiar, error }: Props) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-g-70">
        <input
          id={id}
          type="checkbox"
          checked={marcada}
          onChange={(evento) => onCambiar(evento.target.checked)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 rounded border-g-30 text-primary focus:ring-primary"
        />
        <span>
          Autorizo el tratamiento de mis datos personales según la{' '}
          {/* Ancla, no Link: se abre en otra pestana, asi que no hay navegacion
              interna que enrutar, y la casilla sirve fuera de un Router */}
          <a
            href={RUTAS.privacidad}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary hover:underline"
            onClick={(evento) => evento.stopPropagation()}
          >
            Política de Privacidad
          </a>
          .
        </span>
      </label>

      <TextoError id={`${id}-error`} mensaje={error} />
    </div>
  );
}
