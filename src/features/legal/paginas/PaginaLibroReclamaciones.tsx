import { useState, type FormEvent } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import { RUTAS } from '@/app/rutas/rutas';
import AlertaFormulario from '@/shared/ui/moleculas/AlertaFormulario';
import Boton from '@/shared/ui/atomos/Boton';
import CabeceraCampo from '@/shared/ui/atomos/CabeceraCampo';
import CampoTexto from '@/shared/ui/moleculas/CampoTexto';
import CampoTextoLargo from '@/shared/ui/moleculas/CampoTextoLargo';
import Selector from '@/shared/ui/moleculas/Selector';
import PlantillaLegal from '@/features/legal/componentes/PlantillaLegal';
import { EMPRESA } from '@/features/legal/datos-empresa';
import HojaReclamacion from '@/features/legal/componentes/HojaReclamacion';
import { registrarReclamoApi } from '@/features/legal/servicios/reclamos.api';
import type { ReclamoRegistrado } from '@/features/legal/tipos/reclamo.tipos';

const DOCUMENTOS = [
  { valor: 'DNI', etiqueta: 'DNI' },
  { valor: 'CE', etiqueta: 'Carné de extranjería' },
  { valor: 'Pasaporte', etiqueta: 'Pasaporte' },
  { valor: 'RUC', etiqueta: 'RUC' },
] as const;

interface Campos {
  nombre: string;
  tipoDocumento: string;
  numeroDocumento: string;
  correo: string;
  telefono: string;
  domicilio: string;
  respuestaPor: 'correo' | 'domicilio';
  menorDeEdad: boolean;
  apoderadoNombre: string;
  apoderadoDocumento: string;
  apoderadoTelefono: string;
  apoderadoCorreo: string;
  apoderadoDomicilio: string;
  tipoBien: 'producto' | 'servicio';
  descripcionBien: string;
  montoReclamado: string;
  codigoPedido: string;
  tipo: 'reclamo' | 'queja';
  detalle: string;
  pedido: string;
  conformidad: boolean;
}

const VACIO: Campos = {
  nombre: '',
  tipoDocumento: 'DNI',
  numeroDocumento: '',
  correo: '',
  telefono: '',
  domicilio: '',
  respuestaPor: 'correo',
  menorDeEdad: false,
  apoderadoNombre: '',
  apoderadoDocumento: '',
  apoderadoTelefono: '',
  apoderadoCorreo: '',
  apoderadoDomicilio: '',
  tipoBien: 'producto',
  descripcionBien: '',
  montoReclamado: '',
  codigoPedido: '',
  tipo: 'reclamo',
  detalle: '',
  pedido: '',
  conformidad: false,
};

type Errores = Partial<Record<keyof Campos, string>>;

/**
 * Se revisa aqui porque el reglamento dice que una hoja sin la informacion
 * minima se tiene por no presentada: mejor avisar antes de enviarla que
 * dejar al consumidor creyendo que reclamo.
 */
const revisar = (campos: Campos): Errores => {
  const errores: Errores = {};
  if (campos.nombre.trim().length < 2) errores.nombre = 'Escribe tu nombre completo';
  if (!/^[A-Za-z0-9-]{6,20}$/.test(campos.numeroDocumento.trim()))
    errores.numeroDocumento = 'Escribe tu número de documento';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(campos.correo.trim()))
    errores.correo = 'Escribe un correo válido';
  if (!/^[\d+()\s-]{6,30}$/.test(campos.telefono.trim()))
    errores.telefono = 'Escribe un número de teléfono válido';
  if (campos.domicilio.trim().length < 5) errores.domicilio = 'Escribe tu domicilio';
  if (campos.descripcionBien.trim().length < 3)
    errores.descripcionBien = 'Di qué producto o servicio es';
  if (campos.detalle.trim().length < 10) errores.detalle = 'Cuéntanos qué pasó con algo más de detalle';
  if (campos.pedido.trim().length < 5) errores.pedido = 'Dinos qué esperas que hagamos';
  if (campos.montoReclamado.trim() !== '' && Number.isNaN(Number(campos.montoReclamado)))
    errores.montoReclamado = 'El monto tiene que ser un número';
  if (!campos.conformidad) errores.conformidad = 'Confirma que los datos son correctos';

  if (campos.menorDeEdad) {
    if (campos.apoderadoNombre.trim().length < 2)
      errores.apoderadoNombre = 'Escribe el nombre del apoderado';
    if (!/^[A-Za-z0-9-]{6,20}$/.test(campos.apoderadoDocumento.trim()))
      errores.apoderadoDocumento = 'Escribe su número de documento';
    if (!/^[\d+()\s-]{6,30}$/.test(campos.apoderadoTelefono.trim()))
      errores.apoderadoTelefono = 'Escribe su teléfono';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(campos.apoderadoCorreo.trim()))
      errores.apoderadoCorreo = 'Escribe su correo';
    if (campos.apoderadoDomicilio.trim().length < 5)
      errores.apoderadoDomicilio = 'Escribe su domicilio';
  }

  return errores;
};

const fechaLarga = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });

/** Grupo de dos opciones excluyentes, dibujadas como botones de radio. */
function Opciones<T extends string>({
  leyenda,
  nombre,
  valor,
  opciones,
  onChange,
}: {
  leyenda: string;
  nombre: string;
  valor: T;
  opciones: readonly { valor: T; etiqueta: string; descripcion?: string }[];
  onChange: (valor: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-semibold text-g-80">{leyenda}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {opciones.map((opcion) => (
          <label
            key={opcion.valor}
            className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-g-20 px-3 py-2.5 text-[14px] has-[:checked]:border-hy-60 has-[:checked]:bg-hy-5"
          >
            <input
              type="radio"
              name={nombre}
              value={opcion.valor}
              checked={valor === opcion.valor}
              onChange={() => onChange(opcion.valor)}
              className="mt-[3px] accent-hy-60"
            />
            <span>
              <span className="font-medium text-g-90">{opcion.etiqueta}</span>
              {opcion.descripcion && (
                <span className="block text-[13px] text-g-50">{opcion.descripcion}</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Un bloque numerado de la hoja, como en el formato oficial. */
function Bloque({
  numero,
  titulo,
  children,
}: {
  numero: number;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-xl border border-g-20 p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold text-g-90">
        <span className="mr-2 text-hy-60">{numero}.</span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

export default function PaginaLibroReclamaciones() {
  const [campos, setCampos] = useState<Campos>(VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registrado, setRegistrado] = useState<ReclamoRegistrado | null>(null);

  const cambiar = <C extends keyof Campos>(campo: C, valor: Campos[C]) => {
    setCampos((previo) => ({ ...previo, [campo]: valor }));
    setErrores((previo) => ({ ...previo, [campo]: undefined }));
    setError(null);
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    const fallos = revisar(campos);
    setErrores(fallos);
    if (Object.keys(fallos).length > 0) return;

    setEnviando(true);
    setError(null);
    try {
      const reclamo = await registrarReclamoApi({
        nombre: campos.nombre.trim(),
        tipoDocumento: campos.tipoDocumento,
        numeroDocumento: campos.numeroDocumento.trim(),
        correo: campos.correo.trim(),
        telefono: campos.telefono.trim(),
        domicilio: campos.domicilio.trim(),
        respuestaPor: campos.respuestaPor,
        menorDeEdad: campos.menorDeEdad,
        ...(campos.menorDeEdad
          ? {
              apoderado: {
                nombre: campos.apoderadoNombre.trim(),
                documento: campos.apoderadoDocumento.trim(),
                telefono: campos.apoderadoTelefono.trim(),
                correo: campos.apoderadoCorreo.trim(),
                domicilio: campos.apoderadoDomicilio.trim(),
              },
            }
          : {}),
        tipoBien: campos.tipoBien,
        descripcionBien: campos.descripcionBien.trim(),
        ...(campos.montoReclamado.trim() !== ''
          ? { montoReclamado: Number(campos.montoReclamado) }
          : {}),
        ...(campos.codigoPedido.trim() !== '' ? { codigoPedido: campos.codigoPedido.trim() } : {}),
        tipo: campos.tipo,
        detalle: campos.detalle.trim(),
        pedido: campos.pedido.trim(),
        conformidad: true,
      });
      setRegistrado(reclamo);
    } catch (fallo: unknown) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo registrar la hoja');
    } finally {
      setEnviando(false);
    }
  };

  if (registrado) {
    return (
      <div className="hy-contenedor [--hy-ancho-contenedor:760px] py-10 sm:py-14">
        <div className="cara-oculta-al-imprimir text-center">
          <Icon
            icon="solar:check-circle-bold"
            width="44"
            className="mx-auto text-hy-60"
            aria-hidden
          />
          <h1 className="mt-4 font-serif text-[24px] font-semibold text-g-90">
            Registramos tu {registrado.tipo}
          </h1>
          <p className="mt-3 text-[15px] text-g-70">
            El número de tu hoja es{' '}
            <strong className="font-semibold text-g-90">{registrado.codigo}</strong>. Te enviamos
            una copia a {registrado.correo}; guárdala, es tu constancia.
          </p>
          <p className="mt-2 text-[15px] text-g-70">
            Te respondemos a más tardar el{' '}
            <strong className="font-semibold text-g-90">{fechaLarga(registrado.venceEn)}</strong>.
          </p>
        </div>

        <div className="mt-8">
          <HojaReclamacion reclamo={registrado} />
        </div>

        <div className="cara-oculta-al-imprimir mt-6 flex flex-wrap justify-center gap-3">
          <Boton icono="solar:printer-linear" onClick={() => window.print()}>
            Imprimir mi copia
          </Boton>
          <Link
            to={RUTAS.home}
            className="inline-flex min-h-11 items-center rounded-lg border border-hy-20 bg-white px-4 text-[14px] font-semibold text-hy-80 hover:bg-hy-5"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PlantillaLegal titulo="Libro de Reclamaciones">
      <div className="rounded-xl border border-g-20 bg-g-5 p-4 text-[14px] leading-relaxed text-g-70">
        <p className="font-medium text-g-90">{EMPRESA.razonSocial}</p>
        <p>
          RUC {EMPRESA.ruc} · {EMPRESA.direccionFiscal}
        </p>
        <p className="mt-2">
          Conforme al Código de Protección y Defensa del Consumidor, este es nuestro Libro de
          Reclamaciones virtual. Lo que registres aquí queda guardado y te responderemos dentro de{' '}
          {EMPRESA.diasRespuestaReclamo} días hábiles. Presentar una hoja no es denunciar ante el
          Indecopi ni te impide hacerlo después.
        </p>
      </div>

      <form onSubmit={enviar} noValidate className="space-y-5">
        <Bloque numero={1} titulo="Tus datos">
          <CampoTexto
            id="rec-nombre"
            etiqueta="Nombre y apellidos"
            value={campos.nombre}
            error={errores.nombre}
            autoComplete="name"
            onChange={(e) => cambiar('nombre', e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <CabeceraCampo htmlFor="rec-tipo-documento" etiqueta="Tipo de documento" />
              <Selector
                id="rec-tipo-documento"
                opciones={DOCUMENTOS}
                value={campos.tipoDocumento}
                onChange={(valor) => cambiar('tipoDocumento', valor)}
              />
            </div>
            <CampoTexto
              id="rec-documento"
              etiqueta="Número de documento"
              value={campos.numeroDocumento}
              error={errores.numeroDocumento}
              onChange={(e) => cambiar('numeroDocumento', e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <CampoTexto
              id="rec-correo"
              etiqueta="Correo electrónico"
              type="email"
              value={campos.correo}
              error={errores.correo}
              autoComplete="email"
              onChange={(e) => cambiar('correo', e.target.value)}
            />
            <CampoTexto
              id="rec-telefono"
              etiqueta="Teléfono"
              type="tel"
              value={campos.telefono}
              error={errores.telefono}
              autoComplete="tel"
              onChange={(e) => cambiar('telefono', e.target.value)}
            />
          </div>

          <CampoTexto
            id="rec-domicilio"
            etiqueta="Domicilio"
            value={campos.domicilio}
            error={errores.domicilio}
            autoComplete="street-address"
            onChange={(e) => cambiar('domicilio', e.target.value)}
          />

          <Opciones
            leyenda="¿Cómo quieres que te respondamos?"
            nombre="respuestaPor"
            valor={campos.respuestaPor}
            opciones={[
              { valor: 'correo', etiqueta: 'Por correo electrónico' },
              { valor: 'domicilio', etiqueta: 'Por carta a mi domicilio' },
            ]}
            onChange={(valor) => cambiar('respuestaPor', valor)}
          />

          <label className="flex items-center gap-2.5 text-[14px] text-g-80">
            <input
              type="checkbox"
              checked={campos.menorDeEdad}
              onChange={(e) => cambiar('menorDeEdad', e.target.checked)}
              className="size-4 accent-hy-60"
            />
            Soy menor de edad
          </label>

          {campos.menorDeEdad && (
            <div className="space-y-4 rounded-lg border border-g-20 bg-g-5 p-4">
              <p className="text-[13px] text-g-60">
                Si el reclamante es menor de edad, la hoja necesita los datos de su padre, madre o
                apoderado.
              </p>
              <CampoTexto
                id="rec-apoderado-nombre"
                etiqueta="Nombre del apoderado"
                value={campos.apoderadoNombre}
                error={errores.apoderadoNombre}
                onChange={(e) => cambiar('apoderadoNombre', e.target.value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <CampoTexto
                  id="rec-apoderado-documento"
                  etiqueta="Documento del apoderado"
                  value={campos.apoderadoDocumento}
                  error={errores.apoderadoDocumento}
                  onChange={(e) => cambiar('apoderadoDocumento', e.target.value)}
                />
                <CampoTexto
                  id="rec-apoderado-telefono"
                  etiqueta="Teléfono del apoderado"
                  type="tel"
                  value={campos.apoderadoTelefono}
                  error={errores.apoderadoTelefono}
                  onChange={(e) => cambiar('apoderadoTelefono', e.target.value)}
                />
              </div>
              <CampoTexto
                id="rec-apoderado-correo"
                etiqueta="Correo del apoderado"
                type="email"
                value={campos.apoderadoCorreo}
                error={errores.apoderadoCorreo}
                onChange={(e) => cambiar('apoderadoCorreo', e.target.value)}
              />
              <CampoTexto
                id="rec-apoderado-domicilio"
                etiqueta="Domicilio del apoderado"
                value={campos.apoderadoDomicilio}
                error={errores.apoderadoDomicilio}
                onChange={(e) => cambiar('apoderadoDomicilio', e.target.value)}
              />
            </div>
          )}
        </Bloque>

        <Bloque numero={2} titulo="Qué compraste">
          <Opciones
            leyenda="¿Es un producto o un servicio?"
            nombre="tipoBien"
            valor={campos.tipoBien}
            opciones={[
              { valor: 'producto', etiqueta: 'Producto' },
              { valor: 'servicio', etiqueta: 'Servicio', descripcion: 'Cursos y evaluaciones' },
            ]}
            onChange={(valor) => cambiar('tipoBien', valor)}
          />

          <CampoTexto
            id="rec-bien"
            etiqueta="Qué producto o servicio es"
            value={campos.descripcionBien}
            error={errores.descripcionBien}
            onChange={(e) => cambiar('descripcionBien', e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <CampoTexto
              id="rec-monto"
              etiqueta="Monto reclamado"
              prefijo="S/"
              inputMode="decimal"
              opcional
              value={campos.montoReclamado}
              error={errores.montoReclamado}
              onChange={(e) => cambiar('montoReclamado', e.target.value)}
            />
            <CampoTexto
              id="rec-pedido-codigo"
              etiqueta="Número de pedido"
              opcional
              value={campos.codigoPedido}
              onChange={(e) => cambiar('codigoPedido', e.target.value)}
            />
          </div>
        </Bloque>

        <Bloque numero={3} titulo="Tu reclamo">
          <Opciones
            leyenda="¿Qué quieres registrar?"
            nombre="tipo"
            valor={campos.tipo}
            opciones={[
              {
                valor: 'reclamo',
                etiqueta: 'Reclamo',
                descripcion: 'El producto o servicio no fue lo que esperabas',
              },
              {
                valor: 'queja',
                etiqueta: 'Queja',
                descripcion: 'La atención que recibiste no fue buena',
              },
            ]}
            onChange={(valor) => cambiar('tipo', valor)}
          />

          <CampoTextoLargo
            id="rec-detalle"
            etiqueta="Qué pasó"
            rows={5}
            value={campos.detalle}
            error={errores.detalle}
            onChange={(e) => cambiar('detalle', e.target.value)}
          />

          <CampoTextoLargo
            id="rec-solucion"
            etiqueta="Qué esperas que hagamos"
            rows={3}
            value={campos.pedido}
            error={errores.pedido}
            onChange={(e) => cambiar('pedido', e.target.value)}
          />
        </Bloque>

        <div className="space-y-3 rounded-xl border border-g-20 p-4 sm:p-5">
          <label className="flex items-start gap-2.5 text-[14px] leading-relaxed text-g-80">
            <input
              type="checkbox"
              checked={campos.conformidad}
              onChange={(e) => cambiar('conformidad', e.target.checked)}
              className="mt-[3px] size-4 shrink-0 accent-hy-60"
            />
            <span>
              Confirmo que lo que escribí es cierto y estoy conforme con los términos de mi
              reclamo. Autorizo a {EMPRESA.nombreComercial} a usar mis datos solo para atenderlo.
            </span>
          </label>
          {errores.conformidad && (
            <p role="alert" className="text-[13px] text-red-600">
              {errores.conformidad}
            </p>
          )}
          <p className="text-[13px] text-g-50">
            Esta casilla sustituye a tu firma, como permite el reglamento para el libro virtual.
          </p>
        </div>

        <AlertaFormulario mensaje={error} />

        <Boton type="submit" cargando={enviando} className="w-full sm:w-auto">
          Registrar mi reclamo
        </Boton>
      </form>
    </PlantillaLegal>
  );
}
