import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ModalPago from './ModalPago';
import * as api from '@/features/pedidos/servicios/pedidos.api';
import type { ItemPedido, Pedido } from '@/features/pedidos/tipos/pedido.tipos';

vi.mock('@/features/pedidos/servicios/pedidos.api');

const UUID = '7b73989c-0719-4c06-bd1e-8c7ae193a432';
const items: ItemPedido[] = [{ tipo: 'producto', uuid: UUID, cantidad: 2 }];

const pedidoGuardado: Pedido = {
  uuid: '0192f0aa-1111-7000-8000-000000000001',
  codigo: 'PED-0192F0',
  estadoPago: 'pendiente',
  metodoPago: 'whatsapp',
  subtotal: 51.8,
  descuento: 12,
  total: 39.8,
  createdAt: '2026-10-07T12:00:00.000Z',
  items: [{ tipo: 'producto', nombre: 'Caja de carton', cantidad: 2, precio: 19.9, total: 39.8 }],
};

const alPagar = vi.fn();

const renderizar = () =>
  render(
    <MemoryRouter>
      <ModalPago abierto onCerrar={vi.fn()} total={39.8} items={items} onPagado={alPagar} />
    </MemoryRouter>
  );

describe('ModalPago', () => {
  beforeEach(() => {
    alPagar.mockClear();
    vi.mocked(api.crearPedidoApi).mockResolvedValue(pedidoGuardado);
  });

  it('muestra el total y explica como se coordina el pago', () => {
    renderizar();

    expect(screen.getByRole('heading', { name: 'Confirmar pedido' })).toBeInTheDocument();
    expect(screen.getByText(/39\.80/)).toBeInTheDocument();
    expect(screen.getByText(/coordinar el pago y la agencia de envío/i)).toBeInTheDocument();
  });

  // Mientras no haya pasarela, pedir datos de tarjeta prometia un cobro que no existia
  it('no pide ningun dato de tarjeta', () => {
    renderizar();

    expect(screen.queryByLabelText(/número de tarjeta/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/cvv/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/vencimiento/i)).not.toBeInTheDocument();
    expect(screen.getByText(/no pedimos datos de tarjeta/i)).toBeInTheDocument();
  });

  it('registra el pedido por WhatsApp y avisa al carrito', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(screen.getByRole('button', { name: /^confirmar pedido$/i }));

    await waitFor(() => expect(api.crearPedidoApi).toHaveBeenCalledWith('whatsapp', items));
    expect(alPagar).toHaveBeenCalledWith(pedidoGuardado);
  });

  it('al terminar muestra el codigo del pedido y que queda pendiente de pago', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(screen.getByRole('button', { name: /^confirmar pedido$/i }));

    expect(await screen.findByRole('heading', { name: 'Pedido registrado' })).toBeInTheDocument();
    expect(screen.getByText('PED-0192F0')).toBeInTheDocument();
    expect(screen.getByText('Pendiente de pago')).toBeInTheDocument();
  });

  it('ofrece escribir por WhatsApp con el pedido ya dentro del mensaje', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(screen.getByRole('button', { name: /^confirmar pedido$/i }));
    await screen.findByRole('heading', { name: 'Pedido registrado' });

    const enlace = screen.getByRole('link', { name: /escribir por whatsapp/i });
    expect(enlace).toHaveAttribute('href', expect.stringContaining('wa.me'));
    expect(decodeURIComponent(enlace.getAttribute('href') ?? '')).toContain('PED-0192F0');
  });

  it('si el servidor falla lo dice y no avisa al carrito', async () => {
    const usuario = userEvent.setup();
    vi.mocked(api.crearPedidoApi).mockRejectedValue(new Error('No hay stock suficiente'));
    renderizar();

    await usuario.click(screen.getByRole('button', { name: /^confirmar pedido$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/no hay stock suficiente/i);
    expect(alPagar).not.toHaveBeenCalled();
  });

  // Dos clics seguidos no pueden crear dos pedidos
  it('no registra el pedido dos veces', async () => {
    const usuario = userEvent.setup();
    renderizar();
    const boton = screen.getByRole('button', { name: /^confirmar pedido$/i });

    await usuario.click(boton);
    await usuario.click(boton);

    await waitFor(() => expect(api.crearPedidoApi).toHaveBeenCalledTimes(1));
  });
});
