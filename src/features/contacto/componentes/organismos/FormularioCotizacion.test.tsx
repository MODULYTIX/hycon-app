import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormularioCotizacion from './FormularioCotizacion';
import * as api from '@/features/contacto/servicios/cotizaciones.api';
import type { Cotizacion, EvaluacionErgonomica } from '@/features/contacto/tipos/cotizacion.tipos';

vi.mock('@/features/contacto/servicios/cotizaciones.api');

const EVALUACIONES: EvaluacionErgonomica[] = [
  {
    codigo: 'movimientos-repetitivos',
    nombre: 'Movimientos repetitivos de miembros superiores',
    norma: 'ISO 11228-3:2026',
    precio: 250,
  },
  { codigo: 'levantamiento-cargas', nombre: 'Levantamiento de cargas', norma: 'ISO 11228-1:2021', precio: 200 },
  { codigo: 'empuje-traccion', nombre: 'Empuje y tracción', norma: 'ISO 11228-2:2007', precio: 250 },
  { codigo: 'posturas-forzadas', nombre: 'Posturas forzadas', norma: 'ISO 11226:2000', precio: 200 },
];

const cotizacion: Cotizacion = {
  uuid: '0192f0aa-1111-7000-8000-5f3ad2c91e77',
  codigo: 'COT-C91E77',
  nombre: 'Ana Quispe',
  empresa: null,
  telefono: '902665565',
  correo: 'ana@empresa.com',
  mensaje: null,
  evaluaciones: [EVALUACIONES[1]],
  total: 200,
  estado: 'nuevo',
  createdAt: '2026-10-16T12:00:00.000Z',
};

const rellenar = async (usuario: ReturnType<typeof userEvent.setup>) => {
  await usuario.type(screen.getByLabelText(/nombre y apellido/i), 'Ana Quispe');
  await usuario.type(screen.getByLabelText(/celular/i), '902665565');
  await usuario.type(screen.getByLabelText(/^correo$/i), 'ana@empresa.com');
  await usuario.click(screen.getByRole('checkbox', { name: /autorizo el tratamiento/i }));
};

describe('FormularioCotizacion', () => {
  beforeEach(() => {
    vi.mocked(api.listarEvaluacionesApi).mockResolvedValue(EVALUACIONES);
    vi.mocked(api.solicitarCotizacionApi).mockResolvedValue(cotizacion);
  });

  it('muestra las evaluaciones de forma informativa con sus normas ISO', async () => {
    render(<FormularioCotizacion />);

    expect(await screen.findByText('Levantamiento de cargas')).toBeInTheDocument();
    expect(screen.getByText('ISO 11228-1:2021')).toBeInTheDocument();
    expect(screen.getByText('ISO 11228-3:2026')).toBeInTheDocument();
  });

  // El precio por evaluacion es lo primero que pregunta quien cotiza
  it('cada evaluacion muestra su precio referencial', async () => {
    render(<FormularioCotizacion />);
    await screen.findByText('Levantamiento de cargas');

    const lista = within(screen.getByRole('list', { name: /evaluaciones informativas/i }));
    expect(lista.getAllByText('S/ 250.00')).toHaveLength(2);
    expect(lista.getAllByText('S/ 200.00')).toHaveLength(2);
  });

  it('las evaluaciones son puramente informativas y no tienen checkboxes ni selectores', async () => {
    render(<FormularioCotizacion />);

    expect(await screen.findByText('Levantamiento de cargas')).toBeInTheDocument();
    // El unico checkbox del formulario es el del consentimiento de datos
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.getByRole('checkbox')).toHaveAccessibleName(/autorizo el tratamiento/i);
  });

  it('avisa de los datos de contacto que faltan o estan mal', async () => {
    const usuario = userEvent.setup({ delay: null });
    render(<FormularioCotizacion />);

    await usuario.type(screen.getByLabelText(/celular/i), 'llamame');
    await usuario.type(screen.getByLabelText(/^correo$/i), 'no-es-correo');
    await usuario.click(screen.getByRole('button', { name: /solicitar cotización/i }));

    expect(await screen.findByText(/escribe tu nombre/i)).toBeInTheDocument();
    expect(screen.getByText(/celular válido/i)).toBeInTheDocument();
    expect(screen.getByText(/correo válido/i)).toBeInTheDocument();
    expect(api.solicitarCotizacionApi).not.toHaveBeenCalled();
  });

  it('envia los datos de contacto y las evaluaciones incluidas', async () => {
    const usuario = userEvent.setup({ delay: null });
    render(<FormularioCotizacion />);

    await rellenar(usuario);
    await usuario.type(screen.getByLabelText(/empresa/i), 'Logistica SAC');
    await usuario.click(screen.getByRole('button', { name: /solicitar cotización/i }));

    await waitFor(() =>
      expect(api.solicitarCotizacionApi).toHaveBeenCalledWith({
        name: 'Ana Quispe',
        company: 'Logistica SAC',
        phone: '902665565',
        email: 'ana@empresa.com',
        message: undefined,
        evaluaciones: [
          'movimientos-repetitivos',
          'levantamiento-cargas',
          'empuje-traccion',
          'posturas-forzadas',
        ],
        consentVersion: 'v1',
      })
    );
  });

  it('al enviarse muestra el codigo, el detalle y el enlace de WhatsApp', async () => {
    const usuario = userEvent.setup({ delay: null });
    render(<FormularioCotizacion />);

    await rellenar(usuario);
    await usuario.click(screen.getByRole('button', { name: /solicitar cotización/i }));

    expect(await screen.findByText('COT-C91E77')).toBeInTheDocument();
    const total = screen.getByText(/^total$/i).closest('p') as HTMLElement;
    expect(within(total).getByText(/200\.00/)).toBeInTheDocument();

    const enlace = screen.getByRole('link', { name: /whatsapp/i }).getAttribute('href') as string;
    const texto = new URL(enlace).searchParams.get('text') as string;
    expect(texto).toContain('COT-C91E77');
    expect(texto).toContain('ISO 11228-1:2021');
  });

  it('muestra el motivo si el servidor rechaza la solicitud', async () => {
    const usuario = userEvent.setup({ delay: null });
    vi.mocked(api.solicitarCotizacionApi).mockRejectedValue(
      new Error('Ya enviaste varias solicitudes')
    );
    render(<FormularioCotizacion />);

    await rellenar(usuario);
    await usuario.click(screen.getByRole('button', { name: /solicitar cotización/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/varias solicitudes/i);
  });

  it('si falla la conexion al cargar evaluaciones conserva las base sin mostrar alerta de error', async () => {
    vi.mocked(api.listarEvaluacionesApi).mockRejectedValue(new Error('sin conexion'));
    render(<FormularioCotizacion />);

    expect(await screen.findByText('Levantamiento de cargas')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('desde el acuse se puede pedir otra cotizacion', async () => {
    const usuario = userEvent.setup({ delay: null });
    render(<FormularioCotizacion />);

    await rellenar(usuario);
    await usuario.click(screen.getByRole('button', { name: /solicitar cotización/i }));
    await screen.findByText('COT-C91E77');

    await usuario.click(screen.getByRole('button', { name: /pedir otra cotización/i }));

    // El formulario vuelve limpio
    expect(await screen.findByLabelText(/nombre y apellido/i)).toHaveValue('');
    expect(within(screen.getByRole('button', { name: /solicitar cotización/i })).queryByText(/enviando/i)).toBeNull();
  });
});

describe('consentimiento de datos', () => {
  it('no envia nada si no se autoriza el tratamiento', async () => {
    const usuario = userEvent.setup({ delay: null });
    render(<FormularioCotizacion />);

    await usuario.type(screen.getByLabelText(/nombre y apellido/i), 'Ana Quispe');
    await usuario.type(screen.getByLabelText(/celular/i), '902665565');
    await usuario.type(screen.getByLabelText(/^correo$/i), 'ana@empresa.com');
    await usuario.click(screen.getByRole('button', { name: /solicitar cotización/i }));

    expect(await screen.findByText(/necesitamos tu autorización/i)).toBeInTheDocument();
    expect(api.solicitarCotizacionApi).not.toHaveBeenCalled();
  });

  it('la casilla nace desmarcada', async () => {
    render(<FormularioCotizacion />);

    // Premarcarla invalidaria el consentimiento: tiene que ser un acto expreso
    expect(await screen.findByRole('checkbox', { name: /autorizo el tratamiento/i })).not.toBeChecked();
  });
});
