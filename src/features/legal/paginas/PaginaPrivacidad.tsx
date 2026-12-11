import { Link } from 'react-router-dom';
import { RUTAS } from '@/app/rutas/rutas';
import PlantillaLegal, { Apartado } from '@/features/legal/componentes/PlantillaLegal';
import { EMPRESA } from '@/features/legal/datos-empresa';

export default function PaginaPrivacidad() {
  return (
    <PlantillaLegal titulo="Política de Privacidad" actualizado="2026-12-11">
      <p>
        Esta política explica qué datos personales recogemos, para qué los usamos y cómo puedes
        controlarlos. Se rige por la Ley 29733 de Protección de Datos Personales y su reglamento.
      </p>

      <Apartado titulo="1. Quién responde por tus datos">
        <p>
          {EMPRESA.razonSocial}, con RUC {EMPRESA.ruc} y domicilio en {EMPRESA.direccionFiscal}, es
          la responsable de los datos que nos dejas en {EMPRESA.nombreComercial}. Para cualquier
          asunto de esta política escribe a {EMPRESA.correo}.
        </p>
      </Apartado>

      <Apartado titulo="2. Qué datos recogemos">
        <p>
          <strong>Si creas una cuenta:</strong> nombre, apellidos, correo y, si lo escribes,
          teléfono. También guardamos la fecha en que aceptaste esta política y la versión que
          aceptaste.
        </p>
        <p>
          <strong>Si compras:</strong> lo que pediste, el importe, la dirección de entrega y, si
          pides factura, el RUC y la razón social de tu empresa.
        </p>
        <p>
          <strong>Si pides una cotización o escribes por el formulario:</strong> nombre, empresa,
          teléfono, correo y lo que nos cuentes.
        </p>
        <p>
          <strong>Si presentas una hoja en el Libro de Reclamaciones:</strong> los datos que exige
          el Reglamento del Libro de Reclamaciones, que incluyen tu documento de identidad y tu
          domicilio. Esos datos los pide la norma, no nosotros.
        </p>
        <p>
          <strong>Al navegar:</strong> datos técnicos como tu dirección IP y el tipo de navegador,
          que quedan en los registros del servidor.
        </p>
      </Apartado>

      <Apartado titulo="3. Para qué los usamos">
        <p>
          Para crear y mantener tu cuenta, atender y entregar tus pedidos, darte acceso a los
          cursos que compraste, emitir tu comprobante, responder tus consultas y reclamos, y
          cumplir las obligaciones legales y tributarias que nos alcanzan.
        </p>
        <p>
          No usamos tus datos para publicidad ni te mandamos correos comerciales sin que nos lo
          pidas. No vendemos ni cedemos tus datos a terceros para que te ofrezcan nada.
        </p>
      </Apartado>

      <Apartado titulo="4. Con quién los compartimos">
        <p>
          Solo con quien hace falta para que el servicio funcione: el proveedor que aloja la web y
          la base de datos, el que envía los correos, la pasarela de pago cuando esté activa, y la
          empresa de transporte que te lleva el pedido. Cada uno recibe lo mínimo que necesita.
        </p>
        <p>
          También cuando una autoridad nos lo exija por ley, como SUNAT para los comprobantes o
          INDECOPI en un procedimiento de consumidor.
        </p>
      </Apartado>

      <Apartado titulo="5. Cuánto tiempo los guardamos">
        <p>
          Los datos de tu cuenta, mientras la tengas abierta. Los de una compra, el tiempo que
          exigen las normas tributarias. Las hojas del Libro de Reclamaciones, dos años, que es lo
          que manda su reglamento. Pasado el plazo, los eliminamos o los dejamos sin poder
          atribuirlos a nadie.
        </p>
      </Apartado>

      <Apartado titulo="6. Tus derechos">
        <p>
          Puedes pedirnos en cualquier momento acceder a tus datos, corregirlos si están mal,
          cancelarlos, u oponerte a que los usemos. También puedes retirar tu consentimiento, y
          hacerlo no te cuesta nada ni afecta lo que ya se hizo antes.
        </p>
        <p>
          Escribe a {EMPRESA.correo} indicando qué quieres y adjuntando una copia de tu documento
          de identidad, para que no demos tus datos a otra persona. Te respondemos dentro de los
          plazos que fija la norma.
        </p>
        <p>
          Si crees que no atendimos tu pedido como corresponde, puedes acudir a la Autoridad
          Nacional de Protección de Datos Personales del Ministerio de Justicia.
        </p>
      </Apartado>

      <Apartado titulo="7. Cómo los protegemos">
        <p>
          El sitio viaja cifrado. Tu contraseña no se guarda: guardamos un resumen del que no se
          puede volver atrás. El acceso a la base de datos está restringido y las sesiones caducan
          solas.
        </p>
        <p>
          Ningún sistema es infalible. Si llegara a ocurrir una brecha que te afecte, te lo
          comunicaremos y lo informaremos a la autoridad.
        </p>
      </Apartado>

      <Apartado titulo="8. Cookies">
        <p>
          Usamos cookies propias para mantener tu sesión y cookies de YouTube cuando ves los vídeos
          de los cursos. Lo detallamos en la{' '}
          <Link to={RUTAS.cookies} className="font-medium text-primary hover:underline">
            Política de Cookies
          </Link>
          .
        </p>
      </Apartado>

      <Apartado titulo="9. Menores de edad">
        <p>
          Esta tienda es para mayores de 18 años. No pedimos ni tratamos a sabiendas datos de
          menores. Si detectamos una cuenta de un menor, la eliminamos.
        </p>
      </Apartado>

      <Apartado titulo="10. Cambios en esta política">
        <p>
          Si la cambiamos, actualizamos la fecha de arriba. Cuando el cambio afecte a para qué
          usamos tus datos, te lo avisamos y, si hace falta, te pedimos un nuevo consentimiento.
        </p>
      </Apartado>
    </PlantillaLegal>
  );
}
