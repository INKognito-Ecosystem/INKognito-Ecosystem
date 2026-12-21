import { route, index } from '@react-router/dev/routes'

// Cluster "home" del bloque piloto — infra + estas rutas ya llevan loader/meta()
// real (ver plan en C:\Users\USUARIO\.claude\plans\typed-toasting-lampson.md).
// El resto (Supply/Store/Gym/producto) se registra tal cual estaba en el
// App.jsx viejo — mismo comportamiento de hoy (fetch client-side con
// useCatalog), solo movidas al nuevo sistema de rutas. Se convierten a
// loader en los próximos bloques del plan (Supply → Store → Gym → producto).
//
// ComingSoon retirado de /supply, /store, /gym (2026-07-30) — Jose ya está
// hablando con proveedores y necesita las páginas reales visibles. Las 3
// páginas (SupplyPage/StorePage/GymPage) ya existían completas en el
// código, solo estaban desconectadas de routes.js — no hizo falta traer
// nada de la rama master (que sigue desactualizada, pre-migración SSR).
// Categorías con poco/sin inventario ya muestran "Próximamente disponible"
// automáticamente (ver SupplyCategoryPage.jsx) — no es un bug, es el estado
// esperado mientras se sigue cargando catálogo real.
export default [
  index('components/ecosystem/InkognitoHome.jsx'),
  route('sitemap-catalogo.xml', 'routes/sitemap-catalogo.xml.js'),
  route('jhumaneztattoo', 'routes/HomePage.jsx'),
  route('jhumaneztattoo/agenda', 'routes/JhumaneztattooAgenda.jsx'),
  // Landing mínima — solo el formulario de agenda, sin hero ni portafolio
  // (2026-08-30, Jose). Ver AgendaEnLineaPage.jsx.
  route('agendaenlinea', 'routes/AgendaEnLineaPage.jsx'),
  route('portafolio', 'routes/PortfolioPage.jsx'),
  route('cuidados', 'components/tattoo/CuidadosPage.jsx'),
  route('p/:id', 'components/landing/ProductLandingPage.jsx'),
  route('pedido/:module', 'components/pedido/PedidoOnlinePage.jsx'),
  route('pedido/seguimiento', 'components/pedido/SeguimientoCompraPage.jsx'),

  // Legal
  route('privacidad', 'components/legal/PrivacidadPage.jsx'),
  route('terminos', 'components/legal/TerminosPage.jsx'),
  route('envios-cambios-devoluciones', 'components/legal/EnviosPage.jsx'),

  // Supply
  route('supply', 'components/supply/SupplyPage.jsx'),
  route('supply/machines', 'components/supply/categories/MachinesPage.jsx'),
  route('supply/cartridges', 'components/supply/categories/Cartridges/CartridgesPage.jsx'),
  route('supply/cartuchos-surtidos', 'components/supply/categories/Cartridges/CartuchosSurtidosPage.jsx'),
  // Ficha de producto estilo Mercado Libre (2026-09-15, piloto en
  // Cartuchos) — navegación interna desde SupplyProductCard.jsx cuando
  // light=true, distinta de /p/:id (esa es la landing para tráfico
  // externo de anuncios). Antes de supply/:slug a propósito, mismo
  // criterio de rutas fijas antes del catch-all dinámico.
  route('supply/producto/:id', 'components/supply/SupplyProductDetailPage.jsx'),
  // Página propia de categorías con card+foto, blanca (2026-09-15) — a
  // donde ahora lleva el botón "Categorías" del navbar inferior en vez de
  // /supply#categorias-mobile. Antes de supply/:slug, mismo criterio de
  // rutas fijas antes del catch-all dinámico.
  route('supply/categorias', 'components/supply/SupplyCategoriasPage.jsx'),
  route('supply/cartridges/ez-tattoo', 'components/supply/categories/Cartridges/EZCartridgesPage.jsx'),
  route('supply/cartridges/wjx', 'components/supply/categories/Cartridges/WJXCartridgesPage.jsx'),
  route('supply/power-supplies', 'components/supply/categories/PowerSuppliesPage.jsx'),
  route('supply/ink', 'components/supply/categories/ink/InkPage.jsx'),
  route('supply/ink/vice-colors', 'components/supply/categories/ink/ViceColorsPage.jsx'),
  route('supply/ink/dynamic', 'components/supply/categories/ink/DynamicColorsPage.jsx'),
  route('supply/ink/hype-ink', 'components/supply/categories/ink/HypeInkColorsPage.jsx'),
  route('supply/ink/eternal', 'components/supply/categories/ink/EternalColorsPage.jsx'),
  route('supply/ink/intenze', 'components/supply/categories/ink/IntenzeColorsPage.jsx'),
  route('supply/ink/fusion', 'components/supply/categories/ink/FusionColorsPage.jsx'),
  route('supply/ink/world-famous', 'components/supply/categories/ink/WorldFamousColorsPage.jsx'),
  route('supply/ink/solid-ink', 'components/supply/categories/ink/SolidColorsPage.jsx'),
  route('supply/needles', 'components/supply/categories/NeedlesPage.jsx'),
  route('supply/gloves', 'components/supply/categories/GlovesPage.jsx'),
  route('supply/aftercare', 'components/supply/categories/AftercarePage.jsx'),
  route('supply/accessories', 'components/supply/categories/AccessoriesPage.jsx'),
  route('supply/furniture', 'components/supply/categories/FurniturePage.jsx'),
  route('supply/bundles', 'components/supply/categories/BundlesPage.jsx'),
  route('supply/brands/tattoo-vision', 'components/supply/marcasProfesionales/TattooVisionPage.jsx'),
  route('supply/brands/don-melo', 'components/supply/marcasProfesionales/DonMeloPage.jsx'),
  route('supply/brands/difuso-galeria', 'components/supply/marcasProfesionales/DifusoGaleriaPage.jsx'),
  route('supply/brands/heaven-pro', 'components/supply/marcasProfesionales/HeavenProPage.jsx'),
  route('supply/brands/mamacure', 'components/supply/marcasProfesionales/MamacurePage.jsx'),
  route('supply/brands/royal-three', 'components/supply/marcasProfesionales/RoyalThreePage.jsx'),
  route('supply/brands/proton', 'components/supply/marcasProfesionales/ProtonPage.jsx'),
  route('supply/mobiliario/warlock', 'components/supply/marcasProfesionales/IndustriasWarlockPage.jsx'),
  // 2026-09-13, Jose: "separemos las card de educación... cada uno deberá
  // abrir su propio espacio" — antes una sola AprendePage.jsx con anclas
  // #cursos/#kit/#recursos mostraba las 3 categorías juntas sin importar
  // cuál card se tocara. Ahora cada una es su propia ruta/página.
  route('supply/aprende/cursos', 'components/supply/aprende/CursosPage.jsx'),
  route('supply/aprende/recursos', 'components/supply/aprende/RecursosPage.jsx'),
  // La ficha de un curso individual vive en supply/producto/:id (ver más
  // abajo) — MISMA ficha que abren Destacados y cualquier tienda para
  // cualquier producto físico o afiliado (2026-09-15, Jose). No hay una
  // ruta dedicada aparte para cursos.
  // Supply multitenant (fase 4, 2026-08-07) — catálogo dinámico de un
  // estudio-vendedor (vende_supply activo), a diferencia de las marcas de
  // arriba (archivo fijo por marca) esta ruta sirve a cualquier estudio.
  route('supply/estudio/:id', 'components/supply/EstudioSupplyPage.jsx'),
  // Directorio público de proveedores de Supply (2026-09-12) — equivalente
  // a store/tiendas: deja verificar por cuenta propia que un proveedor es
  // real, sin depender de un link que el mismo proveedor mandó.
  route('supply/proveedores', 'components/supply/SupplyProveedoresPage.jsx'),
  // Registro de proveedor nativo de Supply (2026-09-12) — mismo criterio
  // público que marca/tienda de arriba, ver EstudioProveedorSupplyRegistroPage.jsx.
  route('supply/proveedores/unete', 'components/artistas/EstudioProveedorSupplyRegistroPage.jsx'),
  // A donde lleva "Mi Supply" si este navegador no tiene ningún catálogo
  // guardado — formulario de correo propio de Supply, ver SupplyMiSupplyPage.jsx.
  route('supply/mi-supply', 'components/supply/SupplyMiSupplyPage.jsx'),
  // Proveedores de Supply con pago directo (fase 5, 2026-08-07) — a donde
  // vuelve el comprador tras pagar en Mercado Pago (back_urls de
  // POST /api/estudios-supply-comprar, panel).
  route('supply/compra/resultado', 'components/supply/SupplyCompraResultadoPage.jsx'),
  // Link corto (2026-09-12, Jose: "debería llevar el nombre del
  // negocio... como ya hace Store") — mismo patrón que store/:slug de
  // abajo: SIEMPRE se declara DESPUÉS de las rutas fijas de arriba (React
  // Router prioriza el segmento estático sin importar el orden, pero
  // además SUPPLY_SLUGS_RESERVADOS en server.js nunca deja que un slug
  // nuevo choque con esos nombres). /supply/estudio/:id se queda vivo
  // como link viejo — el loader de EstudioSupplyPage.jsx redirige a
  // /supply/:slug en cuanto el estudio tiene uno (todos desde 2026-09-12).
  route('supply/:slug', 'components/supply/EstudioSupplyPage.jsx', { id: 'supply-estudio-slug' }),

  // Store
  route('store', 'components/store/StorePage.jsx'),
  // Página propia de categorías (2026-09-16, Jose: "esas cards van a pasar
  // a estar dentro de una página, que estará enlazada a el botón
  // categorías del navbar inferior") — mismo patrón que supply/categorias.
  route('store/categorias', 'components/store/StoreCategoriasPage.jsx'),
  route('store/ropa-dama', 'components/store/categories/RopaDamaPage.jsx'),
  route('store/ropa-general', 'components/store/categories/RopaGeneralPage.jsx'),
  route('store/ropa-caballeros', 'components/store/categories/RopaCaballerosPage.jsx'),
  route('store/zapatos-deportivos', 'components/store/categories/ZapatosDeportivosPage.jsx'),
  route('store/zapatos-casuales', 'components/store/categories/ZapatosCasualesPage.jsx'),
  route('store/guayos', 'components/store/categories/GuayosPage.jsx'),
  route('store/tenis-guayo', 'components/store/categories/TenisGuayoPage.jsx'),
  route('store/accesorios', 'components/store/categories/AccesoriosPage.jsx'),
  // Store multitenant (2026-08-29) — catálogo de una tienda conectada,
  // mismo patrón que supply/estudio/:id de arriba. store/estudio/:id se
  // queda vivo como link viejo — el loader redirige a /store/:slug en
  // cuanto la tienda tiene uno (2026-08-30, Jose: "que no sea tan largo,
  // /store/nombredelatienda"). :slug SIEMPRE se declara DESPUÉS de las
  // rutas fijas de arriba (ropa-dama, tiendas, etc.) — React Router
  // prioriza el segmento estático sobre el dinámico sin importar el
  // orden, pero además el backend (STORE_SLUGS_RESERVADOS en server.js)
  // nunca deja que una tienda se registre con esos nombres, así que no
  // hay choque real posible en ningún sentido.
  route('store/estudio/:id', 'components/store/EstudioTiendaPage.jsx'),
  // Ficha de producto estilo Mercado Libre (2026-09-17) — mismo criterio
  // que supply/producto/:id: fija, antes del catch-all store/:slug de
  // abajo.
  route('store/producto/:id', 'components/store/StoreProductDetailPage.jsx'),
  route('store/compra/resultado', 'components/store/TiendaCompraResultadoPage.jsx'),
  // Directorio simple de tiendas — a propósito sin buscador/filtros, su
  // función es verificación independiente, no comparación (ver
  // TiendasDirectorioPage.jsx).
  route('store/tiendas', 'components/store/TiendasDirectorioPage.jsx'),
  // A donde lleva "Mi Tienda" si este navegador no tiene ninguna tienda
  // guardada — formulario de correo propio de Store, ver StoreMiTiendaPage.jsx.
  route('store/mi-tienda', 'components/store/StoreMiTiendaPage.jsx'),

  // Hoteles & Hospedaje dentro de Store (siempre ANTES de store/:slug)
  route('store/hoteles', 'components/store/hoteles/HotelesDirectorioPage.jsx'),
  route('store/hoteles/unete', 'components/store/hoteles/HotelRegistroPage.jsx'),
  route('store/hoteles/mi-hotel', 'components/store/hoteles/StoreMiHotelPage.jsx'),
  route('store/hoteles/reserva/resultado', 'components/store/hoteles/HotelReservaResultadoPage.jsx'),
  route('store/hoteles/:slug', 'components/store/hoteles/HotelDetallePage.jsx'),
  // id explícito — dos route() no pueden compartir el mismo archivo sin
  // un id propio (React Router lo deriva del path del archivo por
  // defecto, y ya está tomado por store/estudio/:id de arriba).
  route('store/:slug', 'components/store/EstudioTiendaPage.jsx', { id: 'store-tienda-slug' }),

  // Gym
  route('gym', 'components/gym/GymPage.jsx'),
  // Página de categorías (2026-09-20) — destino de la pestaña "Categorías"
  // del tab bar inferior de Gym System.
  route('gym/categorias', 'components/gym/GymCategoriasPage.jsx'),
  // Ficha de producto (2026-09-20, Jose: "aplica a la card... la dinámica
  // de los demás módulos, que abra una landing cuando le dé clic") — mismo
  // patrón que supply/producto/:id, store/producto/:id, suplementos/
  // producto/:id. Antes de la categoría fija, por claridad.
  route('gym/producto/:id', 'components/gym/GymProductDetailPage.jsx'),
  route('gym/maquinas-pedido', 'components/gym/categories/MaquinasPedidoPage.jsx'),
  route('gym/materiales', 'components/gym/categories/MaterialesPage.jsx'),
  route('gym/tutoriales', 'components/gym/categories/VideosTutorialesPage.jsx'),
  route('gym/cursos', 'components/gym/categories/CursosPage.jsx'),
  route('gym/recursos', 'components/gym/categories/RecursosPage.jsx'),
  // Suplementos era una página de Gym — se independizó como módulo propio
  // (2026-08-02). Redirect preserva links/SEO viejos de /gym/suplementos.
  route('gym/suplementos', 'routes/RedirectGymSuplementos.jsx'),
  // Tienda de Gym (2026-09-21, Jose: "solo habrá una tienda en este módulo y
  // será la mía... así podría compartir directamente la tienda") — perfil
  // público de la tienda "INKognito Gym Equipment" con sus máquinas. Sin
  // panel de dueño: se gestiona desde el panel admin. Declaradas DESPUÉS de
  // las rutas fijas de arriba (las estáticas ganan igual, pero así queda
  // claro); el loader solo acepta filas `tipo='gym'`, así que /gym/<slug de
  // otro módulo> no muestra nada.
  // Gym System SaaS (software de gestión para gimnasios: acceso QR, antropometría y mensualidades)
  route('gym/gimnasios', 'components/gym/sistema/GymDirectorioPage.jsx'),
  route('gym/para-gimnasios', 'components/gym/sistema/GymParaGimnasiosPage.jsx'),
  route('gym/club/:slug', 'components/gym/sistema/GymPublicoDetallePage.jsx'),
  route('gym/registrar', 'components/gym/sistema/GymRegistroPage.jsx'),
  route('gym/mi-gimnasio', 'components/gym/sistema/GymMiGimnasioPage.jsx'),
  route('gym/panel', 'components/gym/sistema/GymAdminPanelPage.jsx'),
  route('gym/entrenador', 'components/gym/sistema/GymEntrenadorPage.jsx'),
  route('gym/pantalla-qr/:slug', 'components/gym/sistema/GymPantallaQrPage.jsx'),
  route('gym/entrada/:slug', 'components/gym/sistema/GymEntradaQrPage.jsx'),
  route('gym/carnet/:codigo_qr', 'components/gym/sistema/GymCarnetPage.jsx'),

  route('gym/estudio/:id', 'components/gym/EstudioGymPage.jsx'),
  route('gym/:slug', 'components/gym/EstudioGymPage.jsx', { id: 'gym-tienda-slug' }),

  // Suple (INKognito Suple — suplementos deportivos, módulo propio)
  route('suplementos', 'components/suplementos/SuplePage.jsx'),
  // Página de categorías y ficha de producto (2026-09-19, migración de Suple
  // a fondo blanco) — mismo patrón que supply/categorias + supply/producto/:id
  // y store/categorias + store/producto/:id.
  route('suplementos/categorias', 'components/suplementos/SupleCategoriasPage.jsx'),
  route('suplementos/producto/:id', 'components/suplementos/SupleProductDetailPage.jsx'),
  // Suple multitenant (2026-09-20) — mismo patrón que supply/proveedores/
  // unete: registro público, antes de las categorías fijas. estudio/:id y
  // :slug (catch-all) se declaran DESPUÉS de las categorías fijas — mismo
  // criterio que Store/Supply, SUPLE_SLUGS_RESERVADOS en server.js nunca
  // deja que un vendedor se registre con esos nombres.
  route('suplementos/proveedores/unete', 'components/suplementos/EstudioSupleRegistroPage.jsx'),
  // A donde lleva "Mi Suple" si este navegador no tiene ningún catálogo
  // guardado — formulario de correo propio de Suple, ver SupleMiCatalogoPage.jsx.
  route('suplementos/mi-catalogo', 'components/suplementos/SupleMiCatalogoPage.jsx'),
  route('suplementos/compra/resultado', 'components/suplementos/SupleCompraResultadoPage.jsx'),
  route('suplementos/proteinas', 'components/suplementos/categories/ProteinasPage.jsx'),
  route('suplementos/creatina', 'components/suplementos/categories/CreatinaPage.jsx'),
  route('suplementos/pre-entreno', 'components/suplementos/categories/PreEntrenoPage.jsx'),
  route('suplementos/vitaminas', 'components/suplementos/categories/VitaminasPage.jsx'),
  route('suplementos/accesorios', 'components/suplementos/categories/AccesoriosPage.jsx'),
  route('suplementos/tiendas', 'components/suplementos/SupleTiendasDirectorioPage.jsx'),
  route('suplementos/estudio/:id', 'components/suplementos/EstudioSuplePage.jsx'),
  route('suplementos/:slug', 'components/suplementos/EstudioSuplePage.jsx', { id: 'suple-estudio-slug' }),

  // Tattoo Artist Colombia — directorio de artistas (2026-08-03, renombrado
  // de "Urabá" a "Colombia" el 2026-08-06 tras la expansión nacional del
  // registro). Desplegado sin exponer aún: sin link desde InkognitoHome.jsx
  // ni ningún navbar, adrede — ver plan "Directorio de artistas de tatuaje
  // en Urabá" (nombre original del plan).
  route('tattoo-artist-colombia', 'components/artistas/ArtistasColombiaPage.jsx'),
  route('tattoo-artist-colombia/novedades', 'components/artistas/InkNovedadesPage.jsx'),
  route('tattoo-artist-colombia/actividad/:tipo/:id', 'components/artistas/InkActividadPerfilPage.jsx'),
  route('tattoo-artist-colombia/promocionar-evento', 'components/artistas/PromocionarEventoPage.jsx'),
  route('tattoo-artist-colombia/sello/:codigo', 'components/artistas/TarjetaSelloClientePage.jsx', { id: 'ink-sello-qr' }),
  route('tattoo-artist-colombia/tarjeta/:codigoPublico', 'components/artistas/TarjetaSelloClientePage.jsx', { id: 'ink-tarjeta-publica' }),
  route('tattoo-artist-colombia/consentimiento/:tipo/:id', 'components/artistas/ConsentimientoFirmaPage.jsx', { id: 'ink-consentimiento-firmar' }),
  route('tattoo-artist-colombia/consentimiento/ver/:codigoPublico', 'components/artistas/ConsentimientoFirmaPage.jsx', { id: 'ink-consentimiento-ver' }),
  route('tattoo-artist-colombia/cuidados/:tipo/:id', 'components/artistas/CuidadosGuiaPage.jsx'),
  route('tattoo-artist-colombia/stands', 'components/artistas/InkStandsPage.jsx'),
  route('tattoo-artist-colombia/marcas', 'components/artistas/InkMarcasPage.jsx'),
  route('tattoo-artist-colombia/estilos', 'components/artistas/EstilosTatuajeIndicePage.jsx'),
  route('tattoo-artist-colombia/estilos/:slug', 'components/artistas/EstiloTatuajeBlogPage.jsx'),
  route('tattoo-artist-colombia/favoritos', 'components/artistas/InkFavoritosPage.jsx'),
  route('tattoo-artist-colombia/unete', 'components/artistas/ArtistaRegistroPage.jsx'),
  // Verificación de correo + edición de perfil por token (2026-08-05) —
  // ver server.js (panel) para el flujo completo.
  route('tattoo-artist-colombia/mi-perfil', 'components/artistas/ArtistaEditarPerfilPage.jsx'),
  // Legal propio del módulo (2026-08-06, Jose: "este ser un módulo
  // especial así que deberá aparecer solo su información") — separado
  // de /terminos y /privacidad, que son del resto del ecosistema.
  route('tattoo-artist-colombia/terminos', 'components/artistas/TerminosArtistasPage.jsx'),
  route('tattoo-artist-colombia/privacidad', 'components/artistas/PrivacidadArtistasPage.jsx'),
  route('artista/verificar', 'components/artistas/ArtistaVerificarPage.jsx'),
  // Venta de diseños (2026-08-05) — a donde vuelve el comprador tras pagar
  // en Mercado Pago (back_urls de POST /api/disenos-comprar, panel).
  route('artista/diseno/compra', 'components/artistas/DisenoCompraResultadoPage.jsx'),
  // Reservas con anticipo (fase 2, 2026-08-06) — a donde vuelve el cliente
  // tras pagar en Mercado Pago (back_urls de POST /api/artistas-reservar).
  route('artista/reserva/resultado', 'components/artistas/ReservaResultadoPage.jsx'),
  // Estudios de tatuaje (fase 3, 2026-08-06) — un estudio agrupa varios
  // artistas ya existentes; mismo criterio de no-exposición que el resto
  // del módulo (sin link en ningún navbar/home todavía).
  route('tattoo-artist-colombia/estudio/unete', 'components/artistas/EstudioRegistroPage.jsx'),
  route('tattoo-artist-colombia/estudio/verificar', 'components/artistas/EstudioVerificarPage.jsx'),
  route('tattoo-artist-colombia/estudio/mi-perfil', 'components/artistas/EstudioEditarPerfilPage.jsx'),
  route('tattoo-artist-colombia/invitacion', 'components/artistas/InvitacionEstudioPage.jsx'),
  route('tattoo-artist-colombia/estudio/:id', 'components/artistas/EstudioLandingPage.jsx'),
  // Registro de marca (fase 6.5, 2026-08-07) — a propósito SIN ningún
  // link público hacia ella (Jose: "las marcas las sigo creando yo...
  // este no debe ser público"); se comparte la URL a mano.
  route('tattoo-artist-colombia/marca/unete', 'components/artistas/EstudioMarcaRegistroPage.jsx'),
  // Store multitenant (2026-08-29) — registro de tienda, público desde
  // el día uno (a diferencia de la marca de arriba). Se mantiene bajo el
  // mismo namespace tattoo-artist-colombia/ porque toda la gestión de
  // cuenta (verificar, editar-por-token, OAuth de Mercado Pago) ya vive
  // ahí sin importar `tipo` — solo el catálogo de la tienda vive en
  // /store/estudio/:id, ver el bloque Store más abajo.
  route('tattoo-artist-colombia/tienda/unete', 'components/artistas/EstudioTiendaRegistroPage.jsx'),
  route('artista/:id', 'components/artistas/ArtistaLandingPage.jsx'),
  route('proyecto/:token', 'components/artistas/ProyectoClientePage.jsx'),

  // "Ruta del Golfo" — transportadoras multitenant (2026-08-30). Namespace
  // propio, a propósito FUERA de /store y de /tattoo-artist-colombia —
  // genérico desde el día uno para poder conectar con otros módulos más
  // adelante (Jose: "que crezca más allá de Store el día de mañana"), sin
  // marca ni navbar de ninguno de los dos.
  route('transportadoras/unete', 'components/transportadoras/TransportadoraRegistroPage.jsx'),
  route('transportadoras/verificar', 'components/transportadoras/TransportadoraVerificarPage.jsx'),
  route('transportadoras/mi-panel', 'components/transportadoras/TransportadoraPanelPage.jsx'),
  route('transportadoras/:id', 'components/transportadoras/TransportadoraPublicaPage.jsx'),
]
