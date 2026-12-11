import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PaginaHome from './PaginaHome';

vi.mock('@/features/productos/servicios/productos.api', () => ({
  listarProductosApi: vi.fn(),
}));
vi.mock('@/features/cursos/servicios/cursos.api', () => ({
  listarCursosApi: vi.fn(),
}));

import { listarProductosApi } from '@/features/productos/servicios/productos.api';
import { listarCursosApi } from '@/features/cursos/servicios/cursos.api';

const producto = (name: string) => ({
  uuid: `uuid-${name}`,
  name,
  price: 99,
  discountPrice: null,
  stock: 5,
  status: 'active',
  images: [{ imageUrl: 'https://ejemplo/foto.jpg', isThumbnail: true }],
});

const curso = (name: string) => ({
  uuid: `curso-${name}`,
  name,
  price: 149,
  discountPrice: null,
  status: 'active',
  thumbnailUrl: 'https://ejemplo/curso.jpg',
});

const responder = (cursos: unknown[]) => {
  // Ocho productos: la segunda seccion de la portada toma del quinto al octavo
  const elementos = Array.from({ length: 8 }, (_, indice) => producto(`Silla ergonómica ${indice}`));
  vi.mocked(listarProductosApi).mockResolvedValue({ elementos } as never);
  vi.mocked(listarCursosApi).mockResolvedValue({ elementos: cursos } as never);
};

const renderizar = () => render(<MemoryRouter><PaginaHome /></MemoryRouter>);

describe('portada', () => {
  beforeEach(() => vi.clearAllMocks());

  it('invita a los cursos cuando hay alguno publicado', async () => {
    responder([curso('Ergonomía en el puesto de trabajo')]);
    renderizar();

    await waitFor(() =>
      expect(screen.getByRole('link', { name: /ver todos los cursos/i })).toBeInTheDocument()
    );
  });

  it('esconde la sección de cursos si no hay ninguno', async () => {
    responder([]);
    renderizar();

    // Sin cursos la seccion mandaba a una pagina vacia
    await waitFor(() => expect(screen.getByText(/más para tu espacio/i)).toBeInTheDocument());
    expect(screen.queryByRole('link', { name: /ver todos los cursos/i })).toBeNull();
    expect(screen.queryByText(/conocimiento que también acompaña/i)).toBeNull();
  });
});
