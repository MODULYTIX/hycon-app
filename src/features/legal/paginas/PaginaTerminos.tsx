import { Link } from 'react-router-dom';
import { RUTAS } from '@/app/rutas/rutas';
import PlantillaLegal, { Apartado } from '@/features/legal/componentes/PlantillaLegal';
import { EMPRESA } from '@/features/legal/datos-empresa';

export default function PaginaTerminos() {
  return (
    <PlantillaLegal titulo="Términos y condiciones" actualizado="2026-12-10">
      <p>
        Estos términos rigen el uso de {EMPRESA.nombreComercial} y la compra de los productos y
        cursos que ofrecemos. Al crear una cuenta o realizar un pedido, aceptas lo que sigue.
      </p>

      <Apartado titulo="1. Quiénes somos">
        <p>
          {EMPRESA.razonSocial}, con RUC {EMPRESA.ruc} y domicilio en {EMPRESA.direccionFiscal},
          opera esta tienda bajo el nombre comercial {EMPRESA.nombreComercial}. Puedes escribirnos
          a {EMPRESA.correo} o al {EMPRESA.telefono}.
        </p>
      </Apartado>

      <Apartado titulo="2. Qué vendemos">
        <p>
          Equipamiento ergonómico para puestos de trabajo, cursos de formación en ergonomía que se
          ven en línea, y servicios de evaluación ergonómica para empresas. Cada producto muestra su
          precio en soles, con los impuestos incluidos.
        </p>
      </Apartado>

      <Apartado titulo="3. Tu cuenta">
        <p>
          Para comprar necesitas una cuenta. Eres responsable de la contraseña que elijas y de lo
          que se haga desde tu sesión. Si crees que alguien más entró a tu cuenta, cámbiala y
          avísanos.
        </p>
        <p>
          Los cursos son personales: el acceso es para la persona que compró y no se puede ceder,
          compartir ni revender.
        </p>
      </Apartado>

      <Apartado titulo="4. Pedidos y precios">
        <p>
          Un pedido queda confirmado cuando se verifica el pago. Mientras tanto figura como
          pendiente y no da acceso a los cursos ni genera despacho.
        </p>
        <p>
          Los precios y el stock que ves al momento de comprar son los que valen. Si detectamos un
          error evidente en un precio, te lo diremos antes de cobrar y podrás confirmar o anular el
          pedido sin coste.
        </p>
      </Apartado>

      <Apartado titulo="5. Entrega">
        <p>
          Los productos físicos se despachan a la dirección que indiques, por la agencia que elijas
          al comprar. Los plazos y costes dependen del destino y te los confirmamos al coordinar el
          envío.
        </p>
        <p>
          Los cursos están disponibles en tu cuenta apenas se confirma el pago, sin fecha de
          caducidad salvo que se indique lo contrario en la ficha del curso.
        </p>
      </Apartado>

      <Apartado titulo="6. Certificados">
        <p>
          Al terminar todas las partes de un curso puedes emitir su certificado. Se emite una sola
          vez, con el nombre que confirmes, y queda con un código de verificación público. Emitirlo
          con un nombre que no te corresponde invalida el certificado.
        </p>
      </Apartado>

      <Apartado titulo="7. Cambios y devoluciones">
        <p>
          Las condiciones para devolver un producto o pedir el reembolso de un curso están en la{' '}
          <Link to={RUTAS.devoluciones} className="font-medium text-primary hover:underline">
            política de cambios y devoluciones
          </Link>
          , que forma parte de estos términos.
        </p>
      </Apartado>

      <Apartado titulo="8. Uso del contenido">
        <p>
          Los vídeos, textos, imágenes y materiales de los cursos son nuestros o los usamos con
          licencia. Puedes verlos para formarte; no puedes descargarlos, copiarlos, difundirlos ni
          usarlos para formar a terceros sin permiso escrito.
        </p>
      </Apartado>

      <Apartado titulo="9. Datos personales">
        <p>
          Tratamos tus datos para gestionar tu cuenta, tus pedidos y la atención que nos pidas,
          conforme a la Ley 29733 de Protección de Datos Personales. Puedes pedirnos acceder,
          rectificar o eliminar tus datos escribiendo a {EMPRESA.correo}.
        </p>
      </Apartado>

      <Apartado titulo="10. Reclamos">
        <p>
          Si algo no salió como esperabas, escríbenos primero: casi todo se resuelve así. También
          puedes dejar tu reclamo formal en el{' '}
          <Link to={RUTAS.libroReclamaciones} className="font-medium text-primary hover:underline">
            Libro de Reclamaciones
          </Link>
          . Responderemos en un plazo máximo de {EMPRESA.diasRespuestaReclamo} días hábiles.
        </p>
      </Apartado>

      <Apartado titulo="11. Cambios en estos términos">
        <p>
          Podemos actualizarlos. La fecha de arriba indica la última revisión, y los pedidos ya
          realizados se rigen por los términos vigentes cuando se hicieron.
        </p>
      </Apartado>

      <Apartado titulo="12. Ley aplicable">
        <p>
          Se aplica la legislación peruana, en particular el Código de Protección y Defensa del
          Consumidor (Ley 29571). Nada de lo aquí escrito recorta los derechos que esa ley te
          reconoce.
        </p>
      </Apartado>
    </PlantillaLegal>
  );
}
