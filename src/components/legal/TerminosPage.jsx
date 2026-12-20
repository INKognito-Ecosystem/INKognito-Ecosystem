import { Link } from 'react-router'
import LegalPage from './LegalPage'

export const TERMINOS_TITLE = 'Términos y Condiciones de Uso'
export const TERMINOS_UPDATED = '20 de diciembre de 2026'
const DESCRIPTION =
  'Términos y condiciones de INKognito Ecosystem (Colombia): marketplace, hoteles y hospedaje (RNT), software SaaS para gimnasios (Gym System), máquinas bajo pedido, Mercado Pago, retracto (Ley 2439 de 2024) y reversión del pago.'

export function meta() {
  return [
    { title: `${TERMINOS_TITLE} | INKognito Ecosystem` },
    { name: 'description', content: DESCRIPTION },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/terminos` },
  ]
}

// Contenido compartido entre la ruta /terminos (tema oscuro) y LegalModal.jsx (overlay blanco).
export function TerminosContent() {
  return (
    <>
      <div>
        <h2>En pocas palabras</h2>
        <ul>
          <li>
            <strong>Ecosistema modular:</strong> INKognito integra el buscador de tatuadores <strong>INK</strong>,{' '}
            <strong>Supply</strong>, <strong>Store</strong> (tiendas, oficios y <strong>Hoteles &amp; Hospedaje</strong>),{' '}
            <strong>Suple</strong>, <strong>Gym System</strong> (software para gimnasios y máquinas bajo pedido), la red
            logística <strong>Ruta del Golfo</strong> y servicios de desarrollo de software.
          </li>
          <li>
            <strong>Rol claro:</strong> En ventas, reservas de hospedaje y membresías de gimnasios de terceros
            (proveedores, tiendas, hoteles, gimnasios, artistas, estudios y transportadoras) actuamos como plataforma
            tecnológica de intermediación (Art. 53, Ley 1480 de 2011). Solo somos vendedores directos en productos y
            suscripciones propios de INKognito (como <em>INKognito Gym Equipment</em> y las licencias SaaS de{' '}
            <em>Gym System</em>).
          </li>
          <li>
            <strong>Pagos transparentes:</strong> Las compras a terceros se procesan vía <strong>Mercado Pago</strong>{' '}
            con dispersión directa (split); INKognito no retiene el dinero del vendedor.
          </li>
          <li>
            <strong>Retracto actualizado:</strong> Tienes <strong>5 días hábiles</strong> desde la entrega para
            ejercerlo cuando aplique, con reembolso en máximo <strong>15 días calendario</strong> (Ley 2439 de 2024),
            salvo excepciones legales (bienes a pedido, insumos estériles o suplementos desprecintados y contenido
            digital).
          </li>
        </ul>
      </div>

      <div>
        <h2>1. Identificación y Objeto</h2>
        <p>
          Este sitio web (<strong>inkognito-ecosystem.com</strong>) y sus servicios asociados son operados por{' '}
          <strong>INKognito Ecosystem</strong>, iniciativa fundada por <strong>Jose Humanez</strong> con sede
          principal en <strong>Chigorodó, Urabá, Antioquia, Colombia</strong> y cobertura nacional.
        </p>
        <p>
          Al acceder, navegar, registrarte como aliado o realizar una compra o reserva, aceptas estos Términos y
          Condiciones conforme a la <strong>Ley 527 de 1999</strong> (validez jurídica de los mensajes de datos y
          aceptación electrónica), la <strong>Ley 1480 de 2011</strong> (Estatuto del Consumidor) y la{' '}
          <strong>Ley 2439 de 2024</strong>.
        </p>
        <p>
          INKognito Ecosystem opera además como estudio de desarrollo de software (<strong>INKognito Development Studio</strong>),
          responsable de construir y mantener la infraestructura tecnológica de la plataforma.
        </p>
      </div>

      <div>
        <h2>2. Naturaleza Jurídica y Rol Dual (Portal de Contacto vs. Vendedor Directo)</h2>
        <p>
          De conformidad con el <strong>Artículo 53 de la Ley 1480 de 2011</strong> y la{' '}
          <strong>Ley 2439 de 2024</strong>, INKognito cumple dos roles diferenciados que siempre se informan antes
          de pagar:
        </p>
        <ul>
          <li>
            <strong>Plataforma de intermediación / Portal de contacto (Marketplace):</strong> En las ventas y
            servicios ofrecidos por terceros independientes (proveedores de Supply, tiendas y talleres de Store,
            tiendas de Suple, tatuadores y estudios de INK, y transportadoras de Ruta del Golfo), INKognito provee
            la tecnología de publicación, conexión y pago. El contrato de compraventa, servicio o transporte se
            celebra directamente entre el usuario y el tercero oferente, quien responde por la calidad, idoneidad,
            garantía, facturación y entrega.
          </li>
          <li>
            <strong>Vendedor directo:</strong> Únicamente cuando el producto o servicio indique expresamente que es
            ofrecido directamente por INKognito (por ejemplo, catálogo propio o <em>INKognito Gym Equipment</em>).
          </li>
          <li>
            <strong>Registro de oferentes:</strong> INKognito mantiene un registro actualizado de los datos de
            identificación y contacto de los vendedores, estudios y transportadoras registradas, el cual se pone a
            disposición del consumidor para ejercer sus derechos o ante requerimiento de la{' '}
            <strong>Superintendencia de Industria y Comercio (SIC)</strong>.
          </li>
        </ul>
      </div>

      <div>
        <h2>3. Resumen de Módulos y Reglas Clave</h2>
        <div className="overflow-x-auto my-3">
          <table>
            <thead>
              <tr>
                <th>Módulo</th>
                <th>Rol de INKognito</th>
                <th>Regla clave</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>INK (Tattoo Artist Colombia)</strong></td>
                <td>Buscador e intermediario tecnológico</td>
                <td>Citas, anticipos, bioseguridad y diseños son responsabilidad exclusiva del artista o estudio.</td>
              </tr>
              <tr>
                <td><strong>Supply</strong></td>
                <td>Marketplace B2B / enlaces afiliados</td>
                <td>Insumos profesionales y estériles; sin retracto si se abre el empaque sellado.</td>
              </tr>
              <tr>
                <td><strong>Store (Tiendas y Hoteles)</strong></td>
                <td>Marketplace de tiendas, oficios y hospedaje</td>
                <td>Moda, calzado, oficios a medida y reservas hoteleras con RNT vigente; piezas a medida y estadías iniciadas excluidas de retracto.</td>
              </tr>
              <tr>
                <td><strong>Suple</strong></td>
                <td>Marketplace de nutrición deportiva</td>
                <td>Registro Sanitario INVIMA a cargo de cada tienda o gimnasio conectado; sin retracto si se rompe el sello.</td>
              </tr>
              <tr>
                <td><strong>Gym System</strong></td>
                <td>Software SaaS / vendedor directo / intermediario</td>
                <td>Software para gimnasios (QR, antropometría y cobros online), mensualidades de gimnasios aliados y máquinas bajo pedido (excluidas de retracto).</td>
              </tr>
              <tr>
                <td><strong>Ruta del Golfo</strong></td>
                <td>Plataforma de conexión logística</td>
                <td>Transportadoras independientes responsables de custodia, recaudo y entrega.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2>4. Compras, Pagos y Comisiones</h2>
        <ul>
          <li>
            <strong>Pagos en Marketplace (Supply, Store, Suple):</strong> Se procesan dentro del sitio mediante{' '}
            <strong>Mercado Pago</strong> (Payment Brick embebido con tokenización directa en el navegador). El pago
            ingresa directamente a la cuenta de Mercado Pago del vendedor y la comisión de plataforma de INKognito se
            liquida automáticamente en el mismo acto (split OAuth). INKognito no retiene ni administra el dinero del
            vendedor.
          </li>
          <li>
            <strong>Diseños y reservas en INK:</strong> Se pagan mediante <strong>Mercado Pago Checkout Pro</strong>{' '}
            con dispersión directa al artista y comisión fija por transacción.
          </li>
          <li>
            <strong>Hoteles y Hospedaje (Store):</strong> Las reservas se procesan mediante{' '}
            <strong>Mercado Pago</strong> (dispersión directa al hotel). Cada establecimiento define su porcentaje de
            anticipo (o pago total 100%) y saldo en recepción; INKognito cobra una tarifa fija de servicio por reserva
            (informada transparentemente antes de pagar).
          </li>
          <li>
            <strong>Gym System (Mensualidades de Gimnasios y Suscripciones SaaS):</strong> Las inscripciones y
            renovaciones online de alumnos se procesan por <strong>Mercado Pago Split</strong> directo al gimnasio,
            sumando el valor transparente de <em>Pase digital y seguimiento físico</em> ($2.000 COP) y, cuando el
            alumno lo elige, la tarifa mensual del entrenador asignado (cuya liquidación interna es responsabilidad
            exclusiva del gimnasio). Las suscripciones mensuales del software para dueños de gimnasio (Plan Inicial y
            Plan Pro, tras 14 días de prueba gratis) se pagan directamente a INKognito por Mercado Pago, sin cláusulas
            de permanencia.
          </li>
          <li>
            <strong>Máquinas bajo pedido (INKognito Gym Equipment):</strong> Se pagan en línea mediante{' '}
            <strong>Mercado Pago</strong> eligiendo abono inicial del 50% (para iniciar fabricación) o pago total del
            100%. El saldo restante y el flete nacional, cuando apliquen, se coordinan antes del despacho.
          </li>
          <li>
            <strong>Transparencia de precios y comisión de pasarela:</strong> Antes de confirmar el pago se muestra el
            vendedor, el precio total (con comisión de plataforma incluida cuando aplica, así como recargos por cajas
            surtidas personalizadas en Supply si el proveedor los configura) y la política de envío aplicable. Adicionalmente,{' '}
            <strong>Mercado Pago</strong> descuenta su propia tarifa de procesamiento por transacción (variable según
            medio de pago y plazo de acreditación), la cual es asumida por el comercio o aliado receptor del pago y se
            informa de forma transparente en su panel de administración.
          </li>
          <li>
            <strong>Disponibilidad:</strong> El stock se valida al momento del pago. Si un producto no pudiera
            entregarse después de confirmado el pago, el vendedor (o INKognito en ventas propias) te contactará para
            acordar cambio o devolución total del dinero.
          </li>
        </ul>
      </div>

      <div>
        <h2>5. Reglas Específicas por Módulo</h2>
        <ul>
          <li>
            <strong>INK (Buscador Nacional de Tatuadores y Estudios):</strong> Se rige adicionalmente por los{' '}
            <Link to="/tattoo-artist-colombia/terminos">Términos de Tattoo Artist Colombia</Link>. El servicio de
            tatuaje, el cumplimiento de normas sanitarias/bioseguridad y la atención de citas son responsabilidad
            exclusiva del artista o estudio.
          </li>
          <li>
            <strong>Supply (Insumos y Educación):</strong> Los insumos están dirigidos a tatuadores y estudios con
            conocimiento de su manejo seguro y estéril. Los cursos, kits o recursos recomendados con enlaces a
            plataformas externas (como <strong>Hotmart</strong> u otros terceros) corresponden a programas de
            afiliados; su compra, soporte y reembolso se rigen por los términos del tercero.
          </li>
          <li>
            <strong>Suple (Suplementación Deportiva):</strong> Conforme a los{' '}
            <strong>Decretos 3249 de 2006 y 3863 de 2008</strong>,{' '}
            <strong>
              ESTE PRODUCTO ES UN SUPLEMENTO DIETARIO, NO ES UN MEDICAMENTO Y NO SUPLE UNA ALIMENTACIÓN EQUILIBRADA
            </strong>
            . Cada comercio aliado garantiza que los productos que publica cuentan con{' '}
            <strong>Registro Sanitario INVIMA vigente</strong>, etiquetas originales y fecha de vencimiento válida, y
            tiene prohibido atribuir propiedades curativas o terapéuticas.
          </li>
          <li>
            <strong>Store — Hoteles y Hospedaje:</strong> Todo establecimiento de alojamiento publicado declara contar
            con <strong>Registro Nacional de Turismo (RNT) vigente</strong> conforme a la{' '}
            <strong>Ley 2068 de 2020</strong> y el <strong>Decreto 1836 de 2021</strong>, así como cumplir las normas
            de protección a menores contra la ESCNNA (Ley 679 de 2001) y el registro de huéspedes (TRA). La
            disponibilidad, el check-in, las condiciones de cancelación, no-show, aseo y prestación del alojamiento son
            responsabilidad exclusiva del hotel.
          </li>
          <li>
            <strong>Gym System (Software para Gimnasios y Máquinas bajo Pedido):</strong> Cada gimnasio registrado es
            responsable de la prestación del servicio deportivo, la seguridad de sus instalaciones, la idoneidad de sus
            entrenadores, el recaudo y liquidación interna de tarifas de entrenamiento personalizado y la obtención del
            consentimiento del alumno para valoraciones antropométricas o fotografías de progreso. En máquinas
            fabricadas bajo pedido (<em>INKognito Gym Equipment</em>), el tiempo estimado de producción en taller es de
            aproximadamente 30 días calendario desde la confirmación del abono.
          </li>
          <li>
            <strong>Store (Stock vs. Oficios a Medida):</strong> En trabajos fabricados sobre medidas o
            especificaciones del cliente (carpintería o herrería), el taller informará el tiempo estimado de producción
            antes del pago.
          </li>
          <li>
            <strong>Ruta del Golfo (Transportadoras Multitenant, Envíos Directos y Envíos Nacionales):</strong> Las
            transportadoras registradas en Ruta del Golfo son aliados logísticos independientes con{' '}
            <strong>NIT obligatorio</strong> que definen sus propias tarifas en Urabá y zonas de referencia, y son
            responsables de la recogida, custodia, entrega y recaudo contraentrega. En envíos directos solicitados
            desde el perfil público de una transportadora, el usuario elige quién paga el flete (remitente o
            destinatario) y puede fijar pines GPS exactos. Para envíos nacionales fuera de cobertura local, cada
            tienda de Store, Suple o Supply coordina el despacho con su transportadora nacional (o conectando
            voluntariamente su propia cuenta de <strong>MiPaquete</strong>) y registra la guía para aviso automático al
            comprador por WhatsApp. Al recibir un paquete, revisa su estado externo y reporta de inmediato cualquier
            avería o faltante.
          </li>
          <li>
            <strong>Verificación de NIT (Módulo 11 DIAN):</strong> Para mayor confianza del consumidor, el registro de
            NIT es <strong>obligatorio</strong> para Transportadoras (Ruta del Golfo), Proveedores Supply y Gimnasios
            (Gym System), y <strong>opcional</strong> para Estudios de tatuaje, Tiendas Store y Tiendas Suple (otorgando
            el sello de <em>NIT verificado</em>). INKognito valida automáticamente la estructura y el dígito de
            verificación oficial de la DIAN (Módulo 11); dicha validación técnica previene errores y números
            inventados, sin reemplazar la verificación tributaria oficial del RUT/RUES cuando el usuario lo requiera.
          </li>
        </ul>
      </div>

      <div>
        <h2>6. Entregas y Plazos (Art. 50, Ley 1480 de 2011)</h2>
        <p>
          El plazo estimado de despacho y entrega se informa antes de pagar o se acuerda directamente con el vendedor
          cuando el envío es coordinado. A falta de plazo expreso, aplica el término máximo legal de{' '}
          <strong>30 días calendario</strong> contados desde el día siguiente a la confirmación del pedido. Si se
          incumple el plazo sin justificación aceptada por ti, puedes cancelar el pedido y exigir la devolución
          íntegra del dinero sin retenciones.
        </p>
      </div>

      <div>
        <h2>7. Derecho de Retracto y Excepciones (Ley 1480 de 2011 y Ley 2439 de 2024)</h2>
        <p>
          Para compras a distancia de productos físicos no exceptuados, tienes derecho a retractarte dentro de los{' '}
          <strong>5 días hábiles</strong> siguientes a la entrega del bien, devolviéndolo sin uso, en su empaque
          original y con todos sus accesorios (los costos de transporte de retorno corren por cuenta del consumidor).
          Conforme a la <strong>Ley 2439 de 2024</strong>, el reembolso del dinero se realizará en un plazo máximo de{' '}
          <strong>15 días calendario</strong> contados desde que ejerces el retracto, suministras los datos para la
          devolución y entregas el producto en las mismas condiciones.
        </p>
        <p>
          <strong>Excepciones legales (Art. 47, Ley 1480 de 2011) — NO aplica retracto en:</strong>
        </p>
        <ul>
          <li>
            <strong>Bienes confeccionados a pedido o personalizados:</strong> máquinas de gimnasio bajo pedido (Gym),
            trabajos a medida de carpintería o herrería (Store) y diseños personalizados.
          </li>
          <li>
            <strong>Bienes de uso personal, higiene, salud o perecederos desprecintados:</strong> agujas, cartuchos
            estériles, tintas y consumibles de tatuaje abiertos (Supply), suplementos dietarios con sello de seguridad
            roto (Suple) y prendas de uso íntimo/personal.
          </li>
          <li>
            <strong>Contenido digital descargable o de acceso inmediato:</strong> diseños digitales de tatuaje (INK),
            cursos o recursos digitales una vez entregados o habilitado el acceso.
          </li>
          <li>
            <strong>Servicios ya iniciados o con fecha específica:</strong> sesiones de tatuaje iniciadas o ejecutadas,
            reservas de hospedaje en fechas determinadas o ya iniciadas (sujetas a la política de cancelación del
            hotel), mensualidades de gimnasio ya activadas y servicios de transporte ya prestados.
          </li>
        </ul>
        <p>
          Consulta el procedimiento detallado en nuestra{' '}
          <Link to="/envios-cambios-devoluciones">Política de Envíos, Cambios y Devoluciones</Link>.
        </p>
      </div>

      <div>
        <h2>8. Reversión del Pago (Art. 51, Ley 1480 y Decreto 587 de 2016)</h2>
        <p>
          Cuando pagues mediante instrumentos electrónicos (tarjeta de crédito, débito o PSE) a través de Mercado
          Pago, puedes solicitar la reversión del pago dentro de los <strong>5 días hábiles</strong> siguientes a la
          fecha en que conociste la operación fraudulenta o no solicitada, o desde la entrega/fecha límite del
          producto, únicamente por las 5 causales legales:
        </p>
        <ul>
          <li>Fraude o suplantación.</li>
          <li>Operación no solicitada.</li>
          <li>Producto adquirido no recibido.</li>
          <li>Producto entregado que no corresponde a lo solicitado o no cumple características informadas.</li>
          <li>Producto defectuoso.</li>
        </ul>
        <p>
          Debes radicar la queja ante el vendedor (o ante INKognito en compras propias) y notificar a tu entidad
          financiera dentro del mismo plazo de 5 días hábiles, poniendo el producto a disposición para su devolución
          si aplica. Los participantes del proceso de pago cuentan con <strong>15 días hábiles</strong> para hacer
          efectiva la reversión. No aplica para pagos en efectivo contraentrega.
        </p>
      </div>

      <div>
        <h2>9. Garantía Legal (Arts. 7, 8 y 11, Ley 1480 de 2011)</h2>
        <p>
          Todos los productos nuevos cuentan con la garantía informada por el productor o vendedor; en ausencia de
          indicación expresa, aplica el término legal de <strong>1 año</strong> desde la entrega. Para bienes
          perecederos (como suplementos o tintas con fecha de expiración), la garantía rige hasta la fecha de
          vencimiento. En ventas de terceros, la garantía es asumida directamente por el vendedor o productor
          identificado en tu orden.
        </p>
      </div>

      <div>
        <h2>10. Edad Mínima, Normas de Comunidad y Tolerancia Cero</h2>
        <p>
          INKognito Ecosystem es una comunidad profesional basada en el respeto, la seguridad y la transparencia. Todo
          usuario, comprador, artista, estudio, tienda, hotel, gimnasio o transportadora acepta las siguientes reglas
          de estricto cumplimiento:
        </p>
        <ul>
          <li>
            <strong>Edad mínima:</strong> Las compras, contrataciones, registros de aliados y reservas de citas de
            tatuaje están dirigidas exclusivamente a <strong>mayores de 18 años</strong> con plena capacidad legal en
            Colombia.
          </li>
          <li>
            <strong>Tolerancia cero frente a la violencia y el odio:</strong> Queda estrictamente prohibido publicar,
            enviar o promover contenido que muestre o incite violencia física o verbal, crueldad, gore real,
            autolesiones, armas o explosivos, apología al delito o al terrorismo, amenazas, acoso o discursos de odio
            por motivos de raza, género, orientación, religión o condición social.
          </li>
          <li>
            <strong>Protección absoluta a menores (ESCNNA):</strong> Prohibición total e irrevocable de cualquier
            contenido que involucre explotación, abuso o sexualización de niños, niñas o adolescentes (Leyes 679 de
            2001 y 1336 de 2009). Cualquier intento será bloqueado de inmediato y reportado a las autoridades
            competentes en Colombia (Fiscalía / Policía Cibernética).
          </li>
          <li>
            <strong>Imágenes y contenido prohibido vs. arte corporal:</strong> Queda prohibida la pornografía, el
            contenido sexual explícito y las imágenes ofensivas o engañosas. Se permiten fotografías legítimas de
            tatuajes artísticos (INK) y progreso físico privado (Gym System) siempre que sean respetuosas y no
            expongan contenido sexual explícito.
          </li>
          <li>
            <strong>Buen trato y convivencia:</strong> Se exige trato respetuoso en salas de proyectos, reservas,
            soporte y comunicaciones. No se tolerarán insultos, hostigamiento, extorsión ni maltrato hacia clientes,
            artistas, comercios o transportadoras.
          </li>
          <li>
            <strong>Integridad comercial y anti-fraude:</strong> Queda prohibida la suplantación de identidad, el uso
            de portafolios o fotografías robadas de otros artistas o comercios, la venta de productos falsificados,
            ilegales o sin registro sanitario cuando aplique, el spam, el <em>scraping</em> masivo y cualquier intento
            de vulnerar la seguridad técnica de la plataforma.
          </li>
          <li>
            <strong>Moderación automatizada y consecuencias:</strong> INKognito podrá utilizar sistemas automatizados
            de detección y revisión humana para identificar infracciones. Ante incumplimientos aplicaremos medidas
            proporcionales: retiro inmediato del contenido, advertencia, suspensión temporal o{' '}
            <strong>expulsión definitiva y bloqueo de cuenta sin derecho a compensación</strong>, sin perjuicio de
            remitir la evidencia a las autoridades judiciales o a la SIC cuando exista presunción de delito o fraude.
          </li>
        </ul>
      </div>

      <div>
        <h2>11. Propiedad Intelectual (Ley 23 de 1982 y Decisión Andina 351)</h2>
        <p>
          La marca <strong>INKognito</strong>, su logotipo, software, arquitectura, interfaz y contenidos propios
          pertenecen a INKognito Ecosystem. Los catálogos, fotografías, logotipos de marcas oficiales y obras de
          tatuadores pertenecen a sus respectivos titulares, quienes conceden a INKognito una licencia no exclusiva y
          revocable para exhibirlos dentro de la plataforma. Queda prohibida la reproducción o explotación comercial
          sin autorización previa.
        </p>
      </div>

      <div>
        <h2>12. Enlaces a Plataformas de Terceros</h2>
        <p>
          El ecosistema contiene enlaces hacia <strong>WhatsApp</strong>, <strong>Instagram</strong>,{' '}
          <strong>Facebook</strong>, <strong>Mercado Pago</strong> y plataformas educativas externas (como{' '}
          <strong>Hotmart</strong>). Al salir hacia esos sitios aplican los términos y políticas propios de cada
          tercero.
        </p>
      </div>

      <div>
        <h2>13. Responsabilidad, Ley Aplicable y Contacto</h2>
        <p>
          INKognito responde por la disponibilidad razonable y seguridad técnica de la plataforma, sin garantizar
          ausencia absoluta de interrupciones de red o de terceros. Estos términos se rigen por las leyes de la{' '}
          <strong>República de Colombia</strong>; cualquier controversia se someterá a los jueces competentes en
          Colombia, sin perjuicio de las facultades de la <strong>Superintendencia de Industria y Comercio (SIC)</strong>.
        </p>
        <p>
          <strong>Canales de atención y PQR:</strong>{' '}
          <a href="mailto:soporte@inkognito-ecosystem.com">soporte@inkognito-ecosystem.com</a> · Chigorodó, Urabá,
          Antioquia, Colombia.
        </p>
      </div>
    </>
  )
}

export default function TerminosPage() {
  return (
    <LegalPage title={TERMINOS_TITLE} updated={TERMINOS_UPDATED}>
      <TerminosContent />
    </LegalPage>
  )
}
