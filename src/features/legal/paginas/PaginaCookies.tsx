import { Link } from 'react-router-dom';
import { RUTAS } from '@/app/rutas/rutas';
import PlantillaLegal, { Apartado } from '@/features/legal/componentes/PlantillaLegal';
import { EMPRESA } from '@/features/legal/datos-empresa';

export default function PaginaCookies() {
  return (
    <PlantillaLegal titulo="Política de Cookies" actualizado="2026-12-11">
      <p>
        Una cookie es un archivo pequeño que una web deja en tu navegador. Aquí te contamos cuáles
        usamos y para qué, sin rodeos.
      </p>

      <Apartado titulo="1. Cookies necesarias">
        <p>
          Son las que hacen que la tienda funcione. Mantienen tu sesión abierta mientras navegas y
          guardan lo que pusiste en el carrito. Sin ellas tendrías que volver a entrar en cada
          página, así que no se pueden desactivar.
        </p>
        <p>
          Son nuestras, no las comparte nadie más, y se borran cuando cierras sesión o caduca.
        </p>
      </Apartado>

      <Apartado titulo="2. Cookies de YouTube">
        <p>
          Los vídeos de los cursos están alojados en YouTube. Al reproducir uno, YouTube puede
          dejar sus propias cookies en tu navegador, que nosotros no controlamos ni leemos.
        </p>
        <p>
          Usamos el modo de privacidad reforzada de YouTube, que evita esas cookies hasta que le
          das al play. Si no reproduces ningún vídeo, no se dejan.
        </p>
      </Apartado>

      <Apartado titulo="3. Lo que no usamos">
        <p>
          No usamos cookies de publicidad, ni de seguimiento entre sitios, ni perfiles para
          mostrarte anuncios. Tampoco vendemos lo que haces aquí a nadie.
        </p>
      </Apartado>

      <Apartado titulo="4. Cómo controlarlas">
        <p>
          Tu navegador te deja ver, bloquear y borrar cookies desde sus ajustes de privacidad. Ten
          en cuenta que si bloqueas las necesarias no vas a poder iniciar sesión ni comprar.
        </p>
      </Apartado>

      <Apartado titulo="5. Más información">
        <p>
          Qué datos recogemos y qué derechos tienes está en la{' '}
          <Link to={RUTAS.privacidad} className="font-medium text-primary hover:underline">
            Política de Privacidad
          </Link>
          . Si te queda alguna duda, escríbenos a {EMPRESA.correo}.
        </p>
      </Apartado>
    </PlantillaLegal>
  );
}
