import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { RUTAS, rutaCertificadoCurso, rutaCursoDetalle } from '@/app/rutas/rutas';
import { useAutenticacion } from '@/features/autenticacion/hooks/useAutenticacion';
import { obtenerCursoApi } from '@/features/cursos/servicios/cursos.api';
import { obtenerTemarioApi } from '@/features/cursos/servicios/lecciones.api';
import {
  marcarParteVistaApi,
  obtenerProgresoApi,
} from '@/features/aprendizaje/servicios/aprendizaje.api';
import ReproductorLeccion from '@/features/cursos/componentes/organismos/ReproductorLeccion';
import BarraLateralAula from '@/features/aprendizaje/componentes/organismos/BarraLateralAula';
import { fuenteDeLeccion, inicioDeLeccion } from '@/features/cursos/utilidades/video-leccion';
import { formatearDuracion } from '@/shared/utilidades/formato';
import {
  guardarAutoavance,
  leerAutoavance,
} from '@/features/aprendizaje/utilidades/preferencias-aula';
import { esUuid } from '@/shared/utilidades/identificador';
import type { Curso } from '@/features/cursos/tipos/curso.tipos';
import type { Leccion, Temario } from '@/features/cursos/tipos/leccion.tipos';
import type { ProgresoCurso } from '@/features/aprendizaje/tipos/aprendizaje.tipos';

// Un curso sin partes se ve igual: su propio video pasa a ser la unica parte
const comoParte = (curso: Curso): Leccion[] =>
  curso.youtubeId
    ? [
        {
          uuid: curso.uuid,
          titulo: curso.name,
          descripcion: curso.description,
          duracionMinutos: curso.durationMinutes,
          posicion: 1,
          esMuestra: false,
          bloqueada: false,
          tipoVideo: 'youtube',
          videoUrl: curso.videoUrl,
          youtubeId: curso.youtubeId,
          limiteSegundos: null,
        },
      ]
    : [];

const BOTON_NAVEGAR =
  'inline-flex h-11 items-center gap-2 rounded-xl px-4 text-[13.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';

/** El curso ya comprado: el temario a un lado y la parte que se esta viendo al otro. */
export default function PaginaAulaCurso() {
  const { uuid = '' } = useParams();
  const { usuario, cargando: restaurandoSesion } = useAutenticacion();
  const [curso, setCurso] = useState<Curso | null>(null);
  const [temario, setTemario] = useState<Temario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activaUuid, setActivaUuid] = useState<string | null>(null);
  const [progreso, setProgreso] = useState<ProgresoCurso | null>(null);
  const [marcando, setMarcando] = useState(false);
  const [autoavance, setAutoavance] = useState(leerAutoavance);
  // Solo el salto automatico arranca el video: al elegir parte a mano se espera al play
  const [autoReproducir, setAutoReproducir] = useState(false);
  const [panelAbierto, setPanelAbierto] = useState(true);

  useEffect(() => {
    // La consulta va autenticada: primero hay que tener el token restaurado
    if (restaurandoSesion || !usuario) return;
    if (!esUuid(uuid)) {
      setError('Este curso no existe.');
      setCargando(false);
      return;
    }

    const controlador = new AbortController();
    let vigente = true;
    setCargando(true);
    setError(null);

    Promise.all([
      obtenerCursoApi(uuid, controlador.signal),
      obtenerTemarioApi(uuid, controlador.signal),
      // El avance es opcional: si falla, el curso se ve igual
      obtenerProgresoApi(uuid, controlador.signal).catch(() => null),
    ])
      .then(([detalle, contenido, avance]) => {
        if (!vigente) return;
        setCurso(detalle);
        setTemario(contenido);
        setProgreso(avance);
        setActivaUuid(contenido.lecciones[0]?.uuid ?? detalle.uuid);
      })
      .catch((fallo: unknown) => {
        if (!vigente || controlador.signal.aborted) return;
        setError(fallo instanceof Error ? fallo.message : 'No se pudo abrir el curso.');
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
      controlador.abort();
    };
  }, [uuid, usuario, restaurandoSesion]);

  if (!restaurandoSesion && !usuario) {
    return <Navigate to={rutaCursoDetalle(uuid)} replace />;
  }

  if (cargando || restaurandoSesion) {
    return (
      <div
        role="status"
        aria-label="Abriendo el curso"
        className="hy-contenedor [--hy-ancho-contenedor:1040px] animate-pulse py-8"
      >
        <div className="aspect-video w-full rounded-2xl bg-g-20" />
        <div className="mt-6 h-7 w-2/3 rounded bg-g-20" />
        <div className="mt-3 h-4 w-1/3 rounded bg-g-20" />
      </div>
    );
  }

  if (error || !curso || !temario) {
    return (
      <div className="hy-contenedor [--hy-ancho-contenedor:640px] py-24 text-center">
        <h1 className="text-2xl font-medium text-g-80">No pudimos abrir el curso</h1>
        <p role="alert" className="mt-3 text-g-50">
          {error ?? 'Vuelve a intentarlo en un momento.'}
        </p>
        <Link
          to={RUTAS.panelCursos}
          className="mt-6 inline-block font-medium text-primary hover:underline"
        >
          Volver a mis cursos
        </Link>
      </div>
    );
  }

  // Sin acceso no hay aula: se vuelve a la ficha, que es donde se compra
  if (!temario.tieneAcceso) return <Navigate to={rutaCursoDetalle(uuid)} replace />;

  const partes = temario.lecciones.length > 0 ? temario.lecciones : comoParte(curso);
  const indice = Math.max(
    0,
    partes.findIndex((parte) => parte.uuid === activaUuid)
  );
  const actual: Leccion | undefined = partes[indice];
  const fuente = fuenteDeLeccion(actual);

  const vistas = progreso?.partes.filter((parte) => parte.vista).map((parte) => parte.uuid) ?? [];
  const actualVista = actual ? vistas.includes(actual.uuid) : false;

  const marcarVista = async ({ avanzar = false } = {}) => {
    if (!actual) return;

    if (!actualVista && !marcando) {
      setMarcando(true);
      try {
        setProgreso(await marcarParteVistaApi(uuid, actual.uuid));
      } catch {
        // Si no se pudo guardar la marca, el curso se sigue viendo igual
      } finally {
        setMarcando(false);
      }
    }

    // El salto solo ocurre con la opcion activada y si queda parte siguiente
    if (avanzar && indice < partes.length - 1) irA(indice + 1, { reproducir: true });
  };

  const cambiarAutoavance = (activo: boolean) => {
    setAutoavance(activo);
    guardarAutoavance(activo);
  };

  const irA = (destino: number, { reproducir = false } = {}) => {
    const parte = partes[destino];
    if (!parte) return;
    setAutoReproducir(reproducir);
    setActivaUuid(parte.uuid);
  };

  return (
    <div className="flex min-h-[70vh] flex-col bg-g-5 lg:flex-row">
      {panelAbierto && (
        <BarraLateralAula
          cursoNombre={curso.name}
          partes={partes}
          activaUuid={actual?.uuid ?? null}
          vistas={vistas}
          onElegir={(parte) => {
            setAutoReproducir(false);
            setActivaUuid(parte.uuid);
          }}
          onCerrar={() => setPanelAbierto(false)}
        />
      )}

      <main className="order-1 min-w-0 flex-1 lg:order-2">
        <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-g-20 bg-white/95 px-3 py-2.5 backdrop-blur sm:px-5">
          {/* Lo primero de la barra y con flecha: desde el aula no habia forma
              evidente de volver, y en movil solo se veia un icono suelto */}
          <Link
            to={RUTAS.panelCursos}
            aria-label="Volver a mis cursos"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-g-70 transition-colors hover:bg-g-5 hover:text-primary"
          >
            <Icon icon="solar:alt-arrow-left-linear" width="18" height="18" aria-hidden />
            <span className="hidden sm:inline">Mis cursos</span>
          </Link>

          <span aria-hidden className="h-5 w-px shrink-0 bg-g-20" />

          <button
            type="button"
            onClick={() => setPanelAbierto((previo) => !previo)}
            aria-expanded={panelAbierto}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-g-70 transition-colors hover:bg-g-5 hover:text-primary"
          >
            <Icon
              icon={panelAbierto ? 'solar:siderbar-linear' : 'solar:hamburger-menu-linear'}
              width="18"
              height="18"
              aria-hidden
            />
            <span className="hidden sm:inline">Contenido</span>
          </button>

          <span aria-hidden className="h-5 w-px shrink-0 bg-g-20" />

          <Link
            to={rutaCursoDetalle(curso.uuid)}
            className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-g-80 transition-colors hover:text-primary"
          >
            {curso.name}
          </Link>
        </div>

        <div className="hy-contenedor [--hy-ancho-contenedor:1040px] pb-12 sm:py-6">
          {actual && fuente ? (
            <div className="overflow-hidden bg-black shadow-[0_18px_50px_rgba(28,58,57,0.18)] sm:rounded-2xl">
              <ReproductorLeccion
                key={fuente}
                tipo={actual.tipoVideo ?? 'youtube'}
                fuente={fuente}
                titulo={actual.titulo}
                inicio={inicioDeLeccion(actual)}
                // Al llegar al tramo final la parte ya cuenta como vista
                alLlegarAlFinal={() => void marcarVista({ avanzar: autoavance })}
                autoReproducir={autoReproducir}
              />
            </div>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-3 bg-g-90 px-6 text-center text-white sm:rounded-2xl">
              <Icon
                icon="solar:videocamera-record-broken"
                width="38"
                height="38"
                aria-hidden
                className="text-white/60"
              />
              <p className="text-[15px]">
                {partes.length === 0
                  ? 'Estamos preparando el contenido de este curso.'
                  : 'Esta parte todavía no tiene video.'}
              </p>
            </div>
          )}

          <section className="mt-5 bg-white px-5 py-5 ring-1 ring-g-20 sm:rounded-2xl sm:px-7 sm:py-6">
            {partes.length > 0 && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-hy-5 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-primary">
                <Icon icon="solar:play-stream-linear" width="13" height="13" aria-hidden />
                Parte {indice + 1} de {partes.length}
              </p>
            )}

            <h1 className="mt-3 text-[20px] font-semibold leading-snug tracking-tight text-g-90 sm:text-[23px]">
              {actual?.titulo ?? curso.name}
            </h1>

            {actual?.duracionMinutos !== null && actual?.duracionMinutos !== undefined && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] text-g-50">
                <Icon icon="solar:clock-circle-linear" width="14" height="14" aria-hidden />
                {formatearDuracion(actual.duracionMinutos)}
              </p>
            )}

            {actual?.descripcion && (
              <p className="mt-4 max-w-[70ch] whitespace-pre-line text-[14.5px] leading-relaxed text-g-60">
                {actual.descripcion}
              </p>
            )}

            {/* La marca de parte vista es la que suma para el certificado */}
            {progreso && actual && (
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={() => void marcarVista()}
                disabled={actualVista || marcando}
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-medium transition-colors ${
                  actualVista
                    ? 'cursor-default bg-hy-5 text-primary'
                    : 'border border-g-30 text-g-70 hover:border-primary hover:text-primary'
                }`}
              >
                <Icon
                  icon={actualVista ? 'solar:check-circle-bold' : 'solar:check-circle-linear'}
                  width="17"
                  height="17"
                  aria-hidden
                />
                {actualVista ? 'Parte vista' : marcando ? 'Guardando...' : 'Marcar como vista'}
              </button>

              {/* Con esto puesto, al acabar el video se pasa solo a la siguiente parte */}
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] text-g-60">
                <input
                  type="checkbox"
                  role="switch"
                  checked={autoavance}
                  onChange={(evento) => cambiarAutoavance(evento.target.checked)}
                  className="h-4 w-4 accent-hy-60"
                />
                Pasar a la siguiente parte automáticamente
              </label>
              </div>
            )}
          </section>

          {/* Al ver todas las partes se ofrece el certificado */}
          {progreso?.completado && (
            <section className="mt-4 flex flex-col gap-3 bg-hy-5 px-5 py-5 ring-1 ring-hy-20 sm:flex-row sm:items-center sm:justify-between sm:rounded-2xl sm:px-7">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary"
                >
                  <Icon icon="solar:diploma-verified-linear" width="21" height="21" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-g-90">Terminaste el curso</p>
                  <p className="mt-0.5 text-[13px] text-g-60">
                    {progreso.certificado
                      ? `Tu certificado ${progreso.certificado.codigo} ya está emitido.`
                      : 'Ya puedes pedir tu certificado con tu nombre.'}
                  </p>
                </div>
              </div>

              <Link
                to={rutaCertificadoCurso(uuid)}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-marca-oscuro"
              >
                <Icon icon="solar:diploma-linear" width="17" height="17" aria-hidden />
                {progreso.certificado ? 'Ver certificado' : 'Obtener certificado'}
              </Link>
            </section>
          )}

          <nav
            aria-label="Ir a otra parte"
            className="mt-4 flex items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={() => irA(indice - 1)}
              disabled={indice === 0}
              className={`${BOTON_NAVEGAR} border border-g-20 bg-white text-g-70 hover:border-primary hover:text-primary disabled:hover:border-g-20 disabled:hover:text-g-70`}
            >
              <Icon icon="solar:alt-arrow-left-linear" width="16" height="16" aria-hidden />
              Anterior
            </button>

            <button
              type="button"
              onClick={() => irA(indice + 1)}
              disabled={indice >= partes.length - 1}
              className={`${BOTON_NAVEGAR} bg-primary text-white hover:bg-marca-oscuro`}
            >
              Siguiente parte
              <Icon icon="solar:alt-arrow-right-linear" width="16" height="16" aria-hidden />
            </button>
          </nav>
        </div>
      </main>
    </div>
  );
}
