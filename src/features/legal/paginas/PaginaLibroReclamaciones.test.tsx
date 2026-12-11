import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PaginaLibroReclamaciones from './PaginaLibroReclamaciones';
import { registrarReclamoApi } from '@/features/legal/servicios/reclamos.api';

vi.mock('@/features/legal/servicios/reclamos.api', () => ({
  registrarReclamoApi: vi.fn(),
}));

const registrado = {
  codigo: 'LR-000042',
  nombre: 'Ana Quispe',
  tipoDocumento: 'DNI',
  numeroDocumento: '70123456',
  correo: 'ana@correo.com',
  telefono: '902665565',
  domicilio: 'Av. Siempre Viva 123, Arequipa',
  respuestaPor: 'correo',
  menorDeEdad: false,
  apoderado: null,
  tipoBien: 'producto',
  descripcionBien: 'Silla ergonómica',
  montoReclamado: 350,
  codigoPedido: null,
  tipo: 'reclamo',
  detalle: 'Llegó con una pata rota y nadie contesta.',
  pedido: 'Quiero el cambio.',
  venceEn: '2026-12-31T10:00:00.000Z',
  createdAt: '2026-12-10T10:00:00.000Z',
};

const renderizar = () =>
  render(
    <MemoryRouter>
      <PaginaLibroReclamaciones />
    </MemoryRouter>
  );

/** Rellena la hoja con datos validos; devuelve el boton de envio. */
const rellenar = async (usuario: ReturnType<typeof userEvent.setup>) => {
  await usuario.type(screen.getByLabelText(/nombre y apellidos/i), 'Ana Quispe');
  await usuario.type(screen.getByLabelText(/número de documento/i), '70123456');
  await usuario.type(screen.getByLabelText(/^correo electrónico$/i), 'ana@correo.com');
  await usuario.type(screen.getByLabelText(/^teléfono$/i), '902665565');
  await usuario.type(screen.getByLabelText(/^domicilio$/i), 'Av. Siempre Viva 123, Arequipa');
  await usuario.type(screen.getByLabelText(/qué producto o servicio es/i), 'Silla ergonómica');
  await usuario.type(
    screen.getByLabelText(/qué pasó/i),
    'Llegó con una pata rota y nadie contesta.'
  );
  await usuario.type(screen.getByLabelText(/qué esperas que hagamos/i), 'Quiero el cambio.');
  await usuario.click(screen.getByRole('checkbox', { name: /confirmo que lo que escribí/i }));
  return screen.getByRole('button', { name: /registrar mi reclamo/i });
};

describe('Libro de Reclamaciones', () => {
  beforeEach(() => {
    vi.mocked(registrarReclamoApi).mockResolvedValue(registrado);
  });

  it('muestra los datos de la empresa que exige el reglamento', () => {
    renderizar();

    expect(screen.getByText(/20610472398/)).toBeInTheDocument();
    expect(screen.getByText(/H & Y Consultores/i)).toBeInTheDocument();
  });

  it('pide todos los campos del Anexo I', () => {
    renderizar();

    expect(screen.getByLabelText(/nombre y apellidos/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/número de documento/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^correo electrónico$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^teléfono$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^domicilio$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/qué producto o servicio es/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/qué pasó/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/qué esperas que hagamos/i)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /^reclamo/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /^queja/i })).toBeInTheDocument();
  });

  it('registra la hoja y devuelve el número correlativo', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(await rellenar(usuario));

    await waitFor(() => expect(screen.getAllByText(/LR-000042/).length).toBeGreaterThan(0));
    expect(registrarReclamoApi).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Ana Quispe',
        numeroDocumento: '70123456',
        tipo: 'reclamo',
        tipoBien: 'producto',
        conformidad: true,
      })
    );
  });

  it('dice hasta cuándo tenemos para responder', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(await rellenar(usuario));

    await waitFor(() => expect(screen.getByText(/31 de diciembre de 2026/i)).toBeInTheDocument());
  });

  it('deja al consumidor imprimir su copia, con la hoja entera', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(await rellenar(usuario));
    await waitFor(() => expect(screen.getAllByText(/LR-000042/).length).toBeGreaterThan(0));

    // La copia lleva todos los campos, no solo el numero
    expect(screen.getByText('DNI 70123456')).toBeInTheDocument();
    expect(screen.getByText('Av. Siempre Viva 123, Arequipa')).toBeInTheDocument();
    expect(screen.getByText('S/ 350.00')).toBeInTheDocument();
    expect(screen.getByText(/llegó con una pata rota/i)).toBeInTheDocument();
    expect(screen.getByText(/quiero el cambio/i)).toBeInTheDocument();
    // Y los datos del proveedor, que la hoja tambien exige
    expect(screen.getAllByText(/20610472398/).length).toBeGreaterThan(0);

    await usuario.click(screen.getByRole('button', { name: /imprimir mi copia/i }));
    expect(imprimir).toHaveBeenCalled();
  });

  it('sin marcar la conformidad no envía nada', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.type(screen.getByLabelText(/nombre y apellidos/i), 'Ana Quispe');
    await usuario.click(screen.getByRole('button', { name: /registrar mi reclamo/i }));

    expect(registrarReclamoApi).not.toHaveBeenCalled();
    expect(screen.getByText(/confirma que los datos son correctos/i)).toBeInTheDocument();
  });

  it('una hoja incompleta avisa en vez de enviarse', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(screen.getByRole('checkbox', { name: /confirmo que lo que escribí/i }));
    await usuario.click(screen.getByRole('button', { name: /registrar mi reclamo/i }));

    expect(registrarReclamoApi).not.toHaveBeenCalled();
    expect(screen.getByText(/escribe tu nombre completo/i)).toBeInTheDocument();
    expect(screen.getByText(/cuéntanos qué pasó/i)).toBeInTheDocument();
  });

  it('un menor de edad tiene que dar los datos del apoderado', async () => {
    const usuario = userEvent.setup();
    renderizar();

    const boton = await rellenar(usuario);
    await usuario.click(screen.getByRole('checkbox', { name: /soy menor de edad/i }));
    await usuario.click(boton);

    expect(registrarReclamoApi).not.toHaveBeenCalled();
    expect(screen.getByText(/escribe el nombre del apoderado/i)).toBeInTheDocument();
  });

  it('manda el apoderado cuando el reclamante es menor', async () => {
    const usuario = userEvent.setup();
    renderizar();

    const boton = await rellenar(usuario);
    await usuario.click(screen.getByRole('checkbox', { name: /soy menor de edad/i }));
    await usuario.type(screen.getByLabelText(/nombre del apoderado/i), 'Rosa Quispe');
    await usuario.type(screen.getByLabelText(/documento del apoderado/i), '40123456');
    await usuario.type(screen.getByLabelText(/teléfono del apoderado/i), '902665566');
    await usuario.type(screen.getByLabelText(/correo del apoderado/i), 'rosa@correo.com');
    await usuario.type(screen.getByLabelText(/domicilio del apoderado/i), 'Av. Siempre Viva 123');
    await usuario.click(boton);

    await waitFor(() =>
      expect(registrarReclamoApi).toHaveBeenCalledWith(
        expect.objectContaining({
          menorDeEdad: true,
          apoderado: expect.objectContaining({ nombre: 'Rosa Quispe' }),
        })
      )
    );
  });

  it('si el servidor falla lo dice y no finge que se registró', async () => {
    vi.mocked(registrarReclamoApi).mockRejectedValue(new Error('No se pudo conectar'));
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(await rellenar(usuario));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/no se pudo conectar/i));
    expect(screen.queryByText(/LR-000042/)).not.toBeInTheDocument();
  });
});
