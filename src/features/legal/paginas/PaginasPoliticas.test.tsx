import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PaginaPrivacidad from './PaginaPrivacidad';
import PaginaCookies from './PaginaCookies';
import { EMPRESA } from '@/features/legal/datos-empresa';

const pintar = (pagina: React.ReactNode) => render(<MemoryRouter>{pagina}</MemoryRouter>);

describe('Política de Privacidad', () => {
  it('identifica al responsable con su razón social y su RUC', () => {
    pintar(<PaginaPrivacidad />);

    expect(screen.getByText(new RegExp(EMPRESA.razonSocial))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(EMPRESA.ruc))).toBeInTheDocument();
  });

  it('dice cómo ejercer los derechos y a dónde escribir', () => {
    pintar(<PaginaPrivacidad />);

    const derechos = screen.getByRole('heading', { name: /tus derechos/i });
    expect(derechos).toBeInTheDocument();
    // Sin una direccion a la que escribir, el derecho no se puede ejercer
    expect(screen.getAllByText(new RegExp(EMPRESA.correo)).length).toBeGreaterThan(0);
  });

  it('enlaza la política de cookies', () => {
    pintar(<PaginaPrivacidad />);

    expect(screen.getByRole('link', { name: /política de cookies/i })).toHaveAttribute(
      'href',
      '/politica-de-cookies'
    );
  });
});

describe('Política de Cookies', () => {
  it('distingue las cookies necesarias de las de YouTube', () => {
    pintar(<PaginaCookies />);

    expect(screen.getByRole('heading', { name: /cookies necesarias/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /cookies de youtube/i })).toBeInTheDocument();
  });

  it('dice que no hay cookies de publicidad', () => {
    pintar(<PaginaCookies />);

    expect(screen.getByText(/no usamos cookies de publicidad/i)).toBeInTheDocument();
  });
});

describe('fecha de las páginas legales', () => {
  it('muestra el día que se escribió, sin retroceder por la zona horaria', () => {
    pintar(<PaginaPrivacidad />);

    // Un new Date('2026-12-11') se lee como UTC y en Peru caia al 10
    expect(screen.getByText(/11 de diciembre de 2026/i)).toBeInTheDocument();
  });
});
