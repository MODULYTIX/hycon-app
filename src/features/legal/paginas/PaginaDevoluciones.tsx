import { Link } from 'react-router-dom';
import { RUTAS } from '@/app/rutas/rutas';
import PlantillaLegal, { Apartado } from '@/features/legal/componentes/PlantillaLegal';
import { EMPRESA } from '@/features/legal/datos-empresa';

export default function PaginaDevoluciones() {
  return (
    <PlantillaLegal titulo="Cambios y devoluciones" actualizado="2026-12-10">
      <p>
        Vendemos dos cosas distintas y no se devuelven igual: los productos que llegan a tu puerta
        y los cursos que se ven en línea. Aquí está cada caso.
      </p>

      <Apartado titulo="Productos físicos">
        <p>
          Tienes {EMPRESA.diasDevolucionProducto} días desde que recibes el producto para pedir el
          cambio o la devolución, siempre que esté sin usar, completo y con su empaque.
        </p>
        <p>
          Escríbenos a {EMPRESA.correo} o al {EMPRESA.telefono} con tu número de pedido y una foto
          del producto. Te indicamos cómo enviarlo de vuelta.
        </p>
        <p>
          Si el producto llegó defectuoso, dañado o no es el que pediste, el envío de vuelta corre
          por nuestra cuenta y eliges entre el cambio o el reembolso completo. Si la devolución es
          porque cambiaste de opinión, el envío de vuelta corre por la tuya.
        </p>
        <p>
          El reembolso se hace por el mismo medio con el que pagaste, dentro de los 7 días
          siguientes a que recibamos el producto y comprobemos su estado.
        </p>
      </Apartado>

      <Apartado titulo="Cursos en línea">
        <p>
          Un curso se puede devolver mientras <strong>no hayas visto ninguna parte</strong> y dentro
          de los 7 días siguientes a la compra. En ese caso el reembolso es completo.
        </p>
        <p>
          Una vez que empiezas a ver el contenido, el curso no admite devolución: el material ya
          quedó a tu disposición. Por eso cada curso ofrece una muestra gratuita antes de comprar,
          para que sepas qué estás llevando.
        </p>
        <p>
          Si emitiste el certificado del curso, la compra no admite devolución en ningún caso.
        </p>
        <p>
          Esto no se aplica si el curso no funciona como se anunció: si el contenido no carga, está
          incompleto o no corresponde a lo descrito, dínoslo y te devolvemos el importe completo
          aunque ya lo hayas empezado.
        </p>
      </Apartado>

      <Apartado titulo="Evaluaciones ergonómicas">
        <p>
          Los servicios de evaluación se coordinan antes de cobrarse. Si cancelas con más de 48
          horas de antelación a la fecha acordada, no hay coste. Dentro de esas 48 horas puede
          aplicarse el coste de la movilización ya comprometida, que te informaremos antes.
        </p>
      </Apartado>

      <Apartado titulo="Lo que no se devuelve">
        <p>
          Productos usados, incompletos, dañados por mal uso, o sin el empaque original; y cursos
          cuyo contenido ya se empezó a ver, salvo el caso descrito arriba.
        </p>
      </Apartado>

      <Apartado titulo="Si no estás conforme">
        <p>
          Puedes dejar tu reclamo en el{' '}
          <Link to={RUTAS.libroReclamaciones} className="font-medium text-primary hover:underline">
            Libro de Reclamaciones
          </Link>
          . Responderemos en un plazo máximo de {EMPRESA.diasRespuestaReclamo} días hábiles.
        </p>
        <p>
          Esta política no recorta los derechos que te reconoce el Código de Protección y Defensa
          del Consumidor (Ley 29571). Si algo aquí contradice esa ley, manda la ley.
        </p>
      </Apartado>
    </PlantillaLegal>
  );
}
