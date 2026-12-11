import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AvisoCookies from './AvisoCookies';

const pintar = () =>
  render(
    <MemoryRouter>
      <AvisoCookies />
    </MemoryRouter>
  );

describe('AvisoCookies', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('sale en la primera visita y enlaza la política', () => {
    pintar();

    expect(screen.getByRole('region', { name: /aviso de cookies/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /política de cookies/i })).toHaveAttribute(
      'href',
      '/politica-de-cookies'
    );
  });

  it('al cerrarlo no vuelve a aparecer', async () => {
    const usuario = userEvent.setup();
    const { unmount } = pintar();

    await usuario.click(screen.getByRole('button', { name: /entendido/i }));
    expect(screen.queryByRole('region', { name: /aviso de cookies/i })).toBeNull();

    unmount();
    pintar();
    expect(screen.queryByRole('region', { name: /aviso de cookies/i })).toBeNull();
  });
});
