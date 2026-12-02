# Cambios — administración v3 y antecedentes

## Publicidad · campañas con hipótesis · esquema v20

- Entradas separadas para pauta y para publicar sin pagar. Lectura local con procedencia, biblioteca paginada, plazos de 24 horas y simulación que no certifica permisos de Meta.
- Previsualización y lotes privados de opciones con consentimiento explícito. Una respuesta incierta no reenvía la solicitud. La selección efectiva separa la pieza generada de la que se quiere usar y vincula cada pregunta a una referencia o meta.
- La API oficial prepara una campaña pausada con todos los anuncios elegidos. Reparte un único presupuesto entre grupos, verifica el conjunto y exige otra confirmación para activar. La vía asistida bloquea la selección si no puede comprobarla completa.
- Resultados separa cifras por anuncio, totales sumables y ventas vinculadas. Sin 72 horas efectivas verificables por anuncio no se ofrecen cambios de rendimiento: los estados puntuales de Meta no prueban continuidad.
- El respaldo conserva la revisión y distingue evidencia de anuncio y campaña. No desplegado.

## Heka · webhook opcional · esquema v19

- El webhook queda inactivo hasta guardar el secreto vigente, cifrado, en **Configuración → Proveedores de envíos → Heka · API oficial → Webhook de Heka**. Guardarlo o retirarlo no modifica el destino en Heka ni afecta FN Studio. El sondeo habitual solo pasa a conciliación logística diaria tras verificar un evento de guía real contra la API oficial.
- Las novedades con vínculo verificable permiten abrir **Caja de este envío**. Cobro directo, recepción de liquidación y pago de gastos usan confirmación manual; leer, resolver y sincronizar no registran dinero.
- El sondeo acepta el número de página actual devuelto por Heka como texto decimal; sigue rechazando páginas que no corresponden a la consulta.
- La lectura del historial de Heka no bloquea el cambio de vista. Los guardados y operaciones en curso mantienen su protección de navegación.

## Centro de envíos · esquema v18

- Listado de guías paginado desde la entrada humana, totales independientes por transportadora y hasta 20 etiquetas seleccionadas entre páginas. Abrir desde Ali no consulta al proveedor por sí solo.
- Agenda de pedidos y fichas guardadas; preparaciones versionadas y medidas unitarias privadas para productos, obsequios y combos.
- Cotización por conexión y entorno con desglose de importes conocidos, sin inferir moneda ni convertir un importe aislado en total. Cotizar y preparar no emiten guías.
- En Cotizar, producto y destinatario se eligen al inicio. La cantidad propone peso y valor declarado, la dirección completa el destino y la bodega Heka se puede elegir en el mismo formulario. La revisión de guía reutiliza estos datos sin consultar ni emitir por sí sola.
- Sondeo de novedades, bandeja con lecturas por usuario y avisos Web Push optativos. Respaldo comercial `shippingVersion:1`, sin claves, dispositivos, cola ni historial operativo de novedades.

## Administración · rediseño visual adaptable

- Inicio da prioridad a Nuevo pedido, Importar Excel, el directorio de tareas y las cifras del negocio. La asistencia de Ali y la guía de inicio conservan sus acciones.
- Navegación lateral de escritorio, barra inferior móvil e interfaz de ingreso renovadas. Las pantallas internas comparten encabezados, pestañas y controles; en móvil, los filtros de las listas dejan de ocupar espacio fijo al desplazarse.
- En Ali, abrir el historial no cambia la conversación seleccionada. Al retomar una aclaración guardada, el foco vuelve al campo de respuesta; una conversación nueva deja la anterior pendiente.
- Comprobado en Chromium con la compilación local por HTTPS y una sesión de administrador de prueba: 113 comprobaciones sin fallos a 390 y 1440 px. Sin cambios de permisos, lógica de negocio ni vitrina pública. No desplegado.

## Publicidad · conexiones guiadas, inventario de Meta y ficha económica

- **Redes sociales** abre el listado de conexiones, el alta guiada o la ficha enlazada por UUID. La ficha muestra el histórico guardado de esa cuenta, la cobertura y el estado real de la conexión. **Consultar anuncios por fecha** no guarda sus resultados.
- **Publicaciones y campañas** separa **Creadas en All Nutrition** de **Consultadas en Meta**. El inventario remoto usa lecturas guardadas, admite filtros y detalle por captura y muestra los conjuntos dentro de su campaña. La coincidencia comprobada enlaza a la ficha propia sin duplicar la campaña ni habilitar acciones remotas.
- La ficha económica distingue la simulación sin guardar, el rendimiento reportado por Meta y las ventas y la contribución de los pedidos vinculados. Las ventanas, las monedas y el corte comercial se mantienen separados.
- Verificación local: 123 pruebas Node y 8 recorridos Playwright en Chromium de escritorio y móvil, con PostgreSQL desechable y TLS verificado. Sin cambios de esquema o migraciones, uso de cuentas reales de Meta ni despliegue.

## Heka · API oficial en el panel

- Conexión mediante llave cifrada del servidor y entorno explícito. Pedidos ofrece ciudades, bodegas, plantillas, cotización, emisión y búsqueda de guías, historial y calificación de destinatarios, novedades y etiquetas PDF. La solución de novedades requiere rol `seller` en Heka.
- Confirmación explícita para emitir guías o enviar soluciones; historial persistente distingue resultado confirmado e incierto sin reenvío automático. Verificar no repite la escritura remota. Las escrituras remotas no alteran pedidos locales, Caja ni inventario. Heka clásico permanece independiente.
- Las guías verificadas en producción pueden vincularse a un pedido local seleccionado por número exacto y con confirmación explícita. No se registra una entrega ni se infieren fechas a partir del estado remoto.

## 17 de noviembre de 2026 — Verificación de dominio Meta configurable

- Añadido el valor de verificación de Meta al menú Configuración de la vitrina. Se guarda en la configuración existente y genera la metaetiqueta `facebook-domain-verification` en la página de inicio; al vaciar el campo, se retira.
// Se conserva el detalle de implementación remoto y se mantiene la evidencia local.
- Sin migración de base de datos: el nuevo campo usa la configuración JSON existente y su valor inicial es vacío.
- Verificado guardado y lectura pública con SQLite aislado; no se ha desplegado a producción.

## 17 de noviembre de 2026 — Política de privacidad pública

- Política en español publicada en [allnutrition.wintimeapp.co/privacy](https://allnutrition.wintimeapp.co/privacy), con medios de contacto, finalidades, proveedores, seguridad, derechos de titulares y límites de eliminación de datos de Meta.
- Desplegada como `allnutrition:privacy-edfd99d` sobre la imagen productiva aprobada. Se recreó únicamente el servicio web: sin migración; PostgreSQL, scheduler y workers conservaron sus identidades. Verificación HTTP/HTTPS en la VM y recorrido visual escritorio/móvil.

## 17 de noviembre de 2026 — Publicidad desplegada en producción

- Publicadas las integraciones de publicidad, generación de imágenes/GIF con consentimiento de coste y revisión humana, referencias cargadas o de Productos, análisis anual de Meta y configuración de objetivos/píxeles/eventos. Las acciones siguen sujetas a la conexión activa y sus permisos; no hay publicación automática.
- PostgreSQL migrado de v13 a v14 preservando datos, integraciones, exportación comercial y medios. Trabajos e inventario privados fuera de los respaldos comerciales.
- Imágenes de Productos disponibles en solo lectura para el planificador, sin exponerlas al trabajador de navegador ni reconstruir la aplicación.
- Despliegue con aceptación compuesta autorizada, respaldo físico cifrado fuera del servidor y ensayo real de restauración/migración. Disco ampliado en línea a 100 GiB con autorización.
- No se efectuaron inferencias pagadas, campañas ni envíos de eventos reales. Detalles, límites y hashes: [verificación](VERIFICACION.md) y [despliegue/recuperación](DESPLIEGUE.md).

## Publicidad · generación OpenAI y análisis Meta anual · integración local · 16 de noviembre de 2026

- PNG/GIF nativo mediante API Key OpenAI existente, consentimiento de costo variable y envío de referencias, fuentes de biblioteca/Productos/vitrina y salida privada revisable. Original GIF descargable y derivado MP4; procedencia y declaración IA obligatoria. Sin reintento automático de una generación posiblemente enviada.
- OAuth y token manual encolan lectura anual de Ads y contenido actual accesible de Facebook/Instagram, con progreso durable, cursores, permisos, cobertura parcial y respeto de esperas. El token continúa siendo exclusivamente de lectura.
- Objetivo y medición por conexión: alcance, interacción, tráfico, WhatsApp o ventas; píxel/dataset/eventos o referencia externa. La comprobación no instala rastreadores, envía eventos ni acredita compras o causalidad.
- Propuestas recorren todos los resultados guardados por páginas, citan métricas, configuraciones actuales y reglas; histórico no verificable explícito. Se muestran hasta tres pruebas revisables, no promesas de incremento ni aplicación automática.
- Esquema privado v14 en SQLite/PostgreSQL; respaldos comerciales no incluyen prompts, trabajos ni inventario de análisis. Cambios de acceso, configuración o fuentes cercan escrituras tardías. Modelos puros de medición separados del grafo de almacenamiento para evitar ciclos al cargar rutas.
- `npm test`: **1442 aprobadas, 0 fallos, 2 omitidas** por falta de PostgreSQL descartable. Comprobación posterior de medición/análisis: **23/23**. Recorridos de navegador aislados con proveedores sintéticos: carga y ambas fuentes, PNG/GIF, descarga GIF HTTP 200 y reproducción MP4 576×1024/3 s, análisis OAuth/token, objetivo y comprobación de píxel/dataset; escritorio y móvil sin desbordamiento de documento.
- Sin credenciales reales, consumo real, publicación, instalación de seguimiento, despliegue ni cambios en producción. Límites y evidencia en [VERIFICACION.md](VERIFICACION.md).

## Meta · token manual y evaluación de acceso · integración local · 16 de noviembre de 2026

- Conexión alternativa mediante token de acceso manual, cifrado en la custodia API existente y omitido de respuestas, auditoría e idempotencia. Sin migración ni modificación de credenciales reales.
- OAuth y token muestran permisos, vencimiento, recursos, uso reportado y restricciones. La lectura exige tareas y scopes granulares de la cuenta; `ads_management` también puede acreditar lectura. Cero explícito de vencimiento se distingue de una fecha desconocida.
- El método manual es exclusivamente de consulta: bloquea preparación, publicación, activación, pausa y revocación remota incluso con permisos de escritura. No se convierte a OAuth. El flujo OAuth y su publicación conservan sus controles anteriores.
- Consulta explícita por cuenta/período de campañas existentes, con moneda original, alcance no sumado y faltantes distintos de cero. Las respuestas tardías no atraviesan cambios de cuenta, credenciales o configuración. Sin consulta automática a Meta ni fallback entre vías.
- Verificación: `node --test tests/social-token.test.mjs tests/social-meta-access.test.mjs tests/social-meta.test.mjs tests/social-oauth.test.mjs tests/social-meta-publishing.test.mjs tests/social-meta-metrics.test.mjs tests/social-spec.test.mjs tests/social-settings.test.mjs`: **124 pruebas aprobadas**, cero fallos/omisiones. Navegador local con SQLite y proveedor sintético aislados: creación de token, selección/revalidación, evaluación y consulta por token y conexión OAuth; token del formulario borrado. Pantallas escritorio/móvil inspeccionadas; documento móvil de 390 px sin desbordamiento horizontal.
- Límite de evidencia: no se usaron credenciales reales ni se validó consentimiento, cuota o acceso real de una cuenta Meta. Sin publicación, gasto, despliegue ni cambios de producción.

## Ali · continuidad entre fases · corrección local · 14 de noviembre de 2026 UTC

- Las ampliaciones recuperan el objetivo, la síntesis y los pendientes anteriores; revalidan la fuente y retoman los fragmentos no analizados sin reproducir los ya cubiertos.
- Una fuente modificada invalida las síntesis y los cálculos dependientes. Detener o agotar el presupuesto conserva la última síntesis válida, no solo una muestra factual.
- Las peticiones escritas de continuar reciben las conclusiones y fuentes históricas completas; citarlas como datos actuales sigue requiriendo una consulta vigente.
- Regresión con 65 productos Unicode, varios presupuestos aceptados, hallazgos iniciales y finales, sustitución de fuente y citas históricas rechazadas. Sin migración ni ampliación de presupuestos. Verificación local y límites en [VERIFICACION.md](VERIFICACION.md); esta corrección no se ha desplegado.

## Ali v13 desplegado · 13 de noviembre de 2026

- Producción en `allnutrition:release-36c097882f8a`, con runner `allnutrition-social-browser:release-7aa58d58f78e`, fuente `ddd03e6e9f4a55c97d88cc6d30a64cb59cb30851`, sin rebuild al promover.
- Consultas contextuales, análisis recuperable y alternativa Google/Gemini OAuth publicados. APIKey y habilitación existentes preservadas; Google OAuth requiere configurar el cliente del servidor y no se autenticó una cuenta real durante el despliegue.
- Migración inicial v11→v13 seguida de corrección móvil sin nueva migración: 69 tablas, datos/medios/sesiones preservados y PostgreSQL sin reinicios. Aceptación nativa nueva: 1859 contratos, 72 E2E y 17 compuertas; restauración real, respaldo final externo cifrado y revisión productiva escritorio/móvil aprobados.
- Meta y Heka mantienen su estado previo, sin operaciones externas. Procedimiento, hashes, límites y material de recuperación en [DESPLIEGUE.md](DESPLIEGUE.md) y [VERIFICACION.md](VERIFICACION.md).

## Ali · presentación móvil de autenticación · 13 de noviembre de 2026

- Las columnas móviles de formularios usan `minmax(0,1fr)`: opciones largas no amplían la rejilla ni recortan proveedor, autenticación, modelo o proyecto.
- Las descripciones admiten saltos en URLs largas, incluido el endpoint de Gemini. Sin cambios en credenciales, proveedor guardado, autorización o cálculos comerciales.
- El E2E existente comprueba los límites reales de los cuatro controles y la legibilidad del endpoint en escritorio/móvil, además del ancho del documento. Evidencia del primer corte, revisión visual y aceptación posterior en [VERIFICACION.md](VERIFICACION.md).

## Ali · consultas contextuales y análisis recuperable · integración local · 12 de noviembre de 2026

- Alcance fijado al enviar, incluidas métrica guardada, fila/hoja de importación y página de cierres. Intervalos explícitos reutilizan cálculos comerciales; rankings ordenan el grupo completo.
- Resúmenes compactos, proyecciones autorizadas, fragmentos recuperables y separación entre datos desconocidos y datos aún no revisados. Explicaciones con fuentes, interpretación rotulada y aritmética exacta limitada.
- Pase rápido y ampliación de solo lectura mediante **Completar análisis**; etapas, conteos, detención durable, recuperación de historial y páginas de registros ya consultados. Los previews no autorizan guardados.
- Migración privada v13 con workspaces, fragmentos, leases y CAS; fuera del respaldo comercial. Sin despliegue ni uso de credenciales reales. Verificación y límites en [VERIFICACION.md](VERIFICACION.md).

## Ali · Google/Gemini OAuth y APIKey · integración local · 12 de noviembre de 2026

- Autenticación alternativa de Google con código de autorización, PKCE y consentimiento offline; comprobación del modelo con funciones antes de habilitar Ali. APIKey continúa disponible para OpenAI, compatibles y Gemini.
- Tokens y verificadores cifrados con la custodia de Ali; estado de un solo uso ligado a sesión/configuración, renovación serializada, rechazo notificado y desconexión local aunque Google no confirme revocación. No cambia el login general del panel ni añade consumo automático con otra credencial.
- Migración privada v12 con estados y credenciales OAuth fuera del respaldo comercial; conserva las claves existentes. Variables opcionales del cliente Google únicamente en el servidor web; detalles en [DESPLIEGUE.md](DESPLIEGUE.md).
- Por decisión del usuario, OpenAI OAuth no se integra sin autorización para una aplicación web alojada; Anthropic se excluye por su restricción oficial a login de terceros. No se promete acceso API incluido en una suscripción de consumo. Fuentes en [README.md](../README.md#conectar-googlegemini-por-oauth).
- Sin despliegue ni credenciales reales. Pruebas y límites en [VERIFICACION.md](VERIFICACION.md).

## Ali e integraciones desplegados · 12 de noviembre de 2026

- Producción actualizada a `allnutrition:release-7732df7a8764`, con runner privado `allnutrition-social-browser:release-479fcf96432b`. Esquema 11 y 65 tablas tras migración v9→v10→v11 idempotente, sin reiniciar PostgreSQL ni alterar hechos comerciales o medios.
- Aceptación compuesta autorizada: 1745 contratos nativos ya aprobados conservados, 70 E2E nuevos y 17 compuertas completas; rechazo anterior preservado y mismas imágenes sin rebuild. Recuperación real, sandbox, sesión anterior al corte, logout y superficie productiva escritorio/móvil verificados.
- Respaldo final consistente comprobado fuera de la VM antes de migrar; env/TLS y Nginx intactos. Ali y Meta quedan sin configurar y deshabilitados, sin claves reales ni conexiones Heka. Detalle, límites y material de recuperación en [DESPLIEGUE.md](DESPLIEGUE.md) y [VERIFICACION.md](VERIFICACION.md).

## Ali · memoria, acciones revisadas y seguimiento · comprobación local · 11 de noviembre de 2026

- Conversaciones privadas con objetivo, respuestas confirmadas, referencias y hasta tres próximos pasos persistidos. Navegar, cambiar de tema o recargar no elimina la pregunta pendiente ni las tareas sugeridas; los datos históricos se vuelven a consultar antes de actuar. No añade recordatorios programados.
- Configuración autenticada del proveedor y modelo sin reinicio, clave cifrada y omitida de respuestas/prompts. Cambiar configuración o eliminar la clave invalida solicitudes y propuestas pendientes; una respuesta tardía no guarda cambios.
- Lectores acotados de catálogo, pedidos, envíos, caja, informes, recomendaciones, negocio, alertas, importaciones, publicidad, acceso y ayuda de esta aplicación. Reutilizan reglas nativas y conservan fuente, corte, cobertura, moneda y ausencia de datos. No se inventan totales de páginas parciales ni tendencias sin evidencia.
- Puente de formularios con identidad, versión y generación: apertura desde URL, diff, prellenado y guardado humano del payload completo. Conserva campos hermanos, IDs de filas, borradores, foco y controles de aceptación; la invalidez de un importe no bloquea su corrección.
- Ejecutor transaccional con confirmación e idempotencia. Autonomía limitada a texto literal expresamente solicitado sobre un único borrador existente; precios, inventario, estados públicos y operaciones económicas no se autorizan por una interpretación del modelo. Una edición manual concurrente obliga a revisar de nuevo.
- Recibos y auditoría se guardan con la mutación. Repetir una confirmación idéntica recupera el resultado persistido; una decisión distinta o una versión comercial cambiada produce conflicto, sin repetir el efecto.
- Importaciones, publicación social, credenciales y accesos conservan sus flujos humanos. Las recomendaciones no publican, pagan, envían WhatsApp ni consultan noticias externas. Los refrescos sociales no sustituyen borradores con versiones ya reconocidas.
- La migración v11 mantiene configuración, conversaciones, turnos y propuestas fuera del respaldo comercial. Aceptación local completa en SQLite/PostgreSQL y escritorio/móvil; evidencia y límites en [VERIFICACION.md](VERIFICACION.md). No acredita un proveedor externo ni un despliegue.
- El fixture del motor de Ali separa custodia y control en directorios hermanos; mantiene la prohibición de rutas iguales o anidadas y vuelve a ejercitar los trece escenarios del contrato con SQLite y PostgreSQL sin heredar rutas de custodia.
- El contrato de recuperación social usa el vencimiento persistido en vez de un salto fijo. Los E2E esperan las respuestas reales de logout y detalle del pedido antes de comprobar la navegación; conservan los escenarios, la identidad del registro, las guardas y los timeouts internos.
- La captura del borrador se separa de la validación de contexto y guardado: vaciar una cantidad no desmonta el pedido ni pierde sus campos hermanos; las cantidades inválidas siguen rechazadas por los límites de Ali.
- Se restituyen los valores comunes por hoja, incluida la cantidad explícita de obsequios sin columna propia y el destino de navegación desde su bloqueo de revisión.
- La imagen Docker de contratos recibe el adaptador Heka mediante un contexto de build dedicado; el runtime web conserva la exclusión del árbol Electron. Se corrige el rechazo nativo por import ausente sin omitir contratos.
- El fixture conversacional aísla siempre su custodia temporal de las rutas runtime heredadas y las repone al terminar. La aceptación nativa amplía sólo el plazo agregado de contratos a seis horas, sin recortar casos, alterar límites SQL ni desactivar durabilidad.
- El contrato PostgreSQL de revocación prepara su fixture antes del watchdog concurrente de 30 segundos y libera/drena sus barreras si falla. Mantiene las mismas guardas de autorización, límites SQL y durabilidad; humo nativo focalizado de tres pruebas aprobado, sin acreditar todavía promoción.
- El recorrido Heka espera el polling terminal de la consulta vacía antes de iniciar otra; no confunde la captura recibida con el estado de progreso. Se conservan aserciones y límites. Por autorización expresa, aceptación compuesta sobre la misma imagen: 1745 contratos nativos conservados, 70 E2E nuevos y 17 compuertas completas; rechazo previo preservado, sin afirmar todavía promoción productiva.

## Integraciones en ejecución y consulta Heka

- Migración v10 separa configuración social, emparejamientos, dispositivos y capturas de los hechos comerciales. Invalida OAuth pendiente anterior; no modifica pedidos, recaudos, gastos ni caja.
- Los respaldos comerciales excluyen estas tablas internas y rechazan su restauración; una instalación con integraciones configuradas no es un destino vacío para mezclar respaldos.
- Redes sociales se configura y administra sólo en Configuración; Publicidad conserva publicaciones, archivos y resultados. Opciones, OAuth y preparación se ligan a versiones persistidas; procesos vivos y sesiones abiertas observan la habilitación actual.
- Las claves se generan en custodia privada y estable, con conversión explícita de instalaciones antiguas. Runner persistente con Chromium perezoso y liveness independiente de readiness; deshabilitar no afirma una pausa de anuncios remotos.
- Bridge Heka con emparejamiento de un uso, credenciales propias por dispositivo, identidad fijada a una fuente y consultas con leases. Capturas internas limitadas y completas separan guías, paquetes pagados y pendientes; leer o capturar no importa ni confirma dinero.
- Complemento independiente Electron 45.2.3 / electron-builder 26.18.0: IPC cerrado, red HTTPS en main, bearer cifrado por el SO y sesión Heka solo en memoria. No lleva depuración remota, servidor local ni dependencias del panel.
- Adaptador clásico fijo mediante SDK ya cargado, lecturas de servidor paginadas y paquetes completos en las siete transportadoras, con identidad y cabecera contrastadas. Un fallo no se convierte en captura vacía ni truncada.
- Fechas Heka contrastadas con el SDK real: `fechaPago` es un día sin hora; las marcas `seconds`/`nanoseconds` se preservan sin redondear ni atribuirles una fecha de pago. La cabecera aporta una marca informativa, no un instante bancario.
- Resultados separados y preparación retomable de un XLSX/lote por captura. Manifiesto original ligado a revisión/respaldo; paquetes completos o exclusión expresa, incluidos documentos distintos de una misma guía. Declaraciones pendientes de conciliación, sin cobros, gastos ni recepción ficticios.
- Los volúmenes de custodia son entradas privadas de ejecución, no archivos trazables del build; los artefactos web excluyen datos, aceptación privada y el paquete de escritorio.

## Informes y Publicidad guiados · publicados el 8 de noviembre de 2026

- Publicados como `allnutrition:release-f0474580c564`, con la misma imagen Linux/amd64 aceptada en web y scheduler, sin rebuild ni migración. Aceptación nativa nueva: 1268 contratos sin fallos/omisiones, 64 E2E aprobadas y las 17 compuertas oficiales.
- Recuperación real con ambos runtimes y humo compilado en clon: tablas/esquema, exportación completa y medios conservados. Respaldo final con escritores detenidos y copia fuera de la VM verificada antes de promover.
- En el dominio real se comprobaron guía de teclado, consulta persistente de Resultados, modo guardado de Informes, escritorio/móvil, sesión anterior y logout. Se conservaron los 300 pedidos, sus fletes y los cuatro medios; no se guardaron operaciones comerciales, reimportaron datos ni habilitó Meta. Evidencia y recuperación en [VERIFICACION.md](VERIFICACION.md) y [DESPLIEGUE.md](DESPLIEGUE.md).

## Publicidad sencilla y guiada

- Áreas y tareas con nombres consistentes: Publicaciones, Imágenes y videos, Resultados y Cuentas conectadas. Guía opcional contextual, ejemplos ficticios y glosario; leerla no guarda, publica ni autoriza inversión.
- Crear un borrador requiere solo un nombre. Los cinco pasos distinguen publicación sin inversión de anuncio pagado, explican objetivos, archivos, ubicaciones, fechas y presupuesto total. Continuar no guarda; aprobar orgánico autoriza publicar, mientras preparar pauta no activa gasto.
- Búsqueda, filtros principales y chips visibles; criterios adicionales desplegables. Los filtros de Resultados sobreviven a URL, recarga, historial y retorno de login sin contaminar otras áreas. Las consultas anteriores quedan identificadas e inactivas mientras se actualiza la selección.
- Biblioteca buscable por nombre y estado, con etiquetas propias de archivos, procesamiento real y vista previa privada. Archivar conserva bytes e historia, no libera espacio ni cambia contenido publicado.
- Conexión oficial y acceso asistido con requisitos independientes; capacidades, bloqueos y pausas pendientes visibles. Evidencia técnica disponible bajo demanda y cantidades de eliminación local traducidas sin cambiar sus confirmaciones.
- Resultados antes que evidencia técnica: estado por red, cifras con fuente/cobertura, pedidos y gastos vinculados, ideas para otro borrador y configuración aprobada de solo lectura. Cero, ausencia, captura parcial, presupuesto autorizado, gasto Meta, gastos de Caja y pagos siguen siendo distintos.
- Estilos locales y controles de teclado/móvil, sin dependencias, endpoints, migraciones ni cambios de contratos de publicación. Aceptación y límites en [VERIFICACION.md](VERIFICACION.md); no implica publicación ni gasto efectivos en Meta.

## Informes sencillos y guiados · consulta y copias históricas

- Consulta organizada por origen, área, período y filtros visibles. «Guardar copia» conserva una versión en el panel; «Descargar Excel» incluye todas las áreas, registros y definiciones, también desde un detalle.
- El modo guardado, la consulta y los detalles sobreviven a recarga, historial y retorno de login. Abrir una copia usa sus filtros históricos de solo lectura; volver al listado o consultar datos actuales recupera su período y los seis filtros disponibles. Una copia con filtro de origen no admite ampliar la consulta actual desde esta interfaz.
- Explicaciones breves junto a las cifras, cobertura vacía distinta de completa y pendientes antes de las tarjetas. Los registros conservan exclusiones, paginación y tramo comparado; cerrar el detalle devuelve el foco después de cargar el resultado.
- Versiones explícitas y estados de preparación reales: una solicitud aceptada todavía no es una copia lista. El seguimiento conserva la consulta solicitada aunque se cambie de período; cerrarlo no cancela el trabajo del servidor.
- Guía opcional de teclado con ejemplos ficticios y glosario, sin escrituras ni progreso guardado. Sin dependencias, endpoints, migraciones ni cambios de reglas financieras.

## Caja clara y guiada · publicada el 7 de noviembre de 2026

- Resumen separado en disponible actual, por recibir, gastos por pagar (incluidos sueldos) y créditos. Acciones del día visibles, requisitos explicados y cuentas archivadas consultables sin perder su saldo del consolidado.
- Filtros de Caja aplicables por vista: cuenta solo en resumen/movimientos, persona en gastos/sueldos y origen en liquidaciones. Chips, período, detalle e historial mantienen los callbacks y la URL existentes; las consultas en curso ocultan los datos anteriores en vez de presentarlos como actuales.
- Catálogo compartido de etiquetas en español y guía opcional nativa, sin guardar progreso, ejecutar operaciones ni incorporar bibliotecas. La ayuda de formularios distingue obligación, pago, declaración, recepción, anticipo y reversión.
- Gasto pendiente por defecto, también en Pedidos. El pago inmediato requiere elegirlo; volver a pendiente omite cuenta/fecha/referencia del envío. Corregir conserva identidad e historial sin añadir otro pago. Revisión previa accesible y selección de cuentas activas; traslados exigen destinos distintos.
- Consulta de cierre de solo lectura para cuenta/fecha con las mismas validaciones de guardado. Respuestas antiguas no sustituyen la selección nueva, los fallos conservan el conteo y guardar recalcula el esperado de forma autoritativa. Cerrar no ajusta dinero ni acepta saldos enviados por el cliente.
- Publicada como `allnutrition:release-e91b4832ea0e`, misma imagen Linux/amd64 aceptada para web/scheduler, sin rebuild ni migración. Aceptación nativa nueva: 1263 contratos y 54 E2E sin fallos/omisiones; recuperación real de 56 tablas y humo de escritorio/móvil aprobados. Respaldo final congelado y copia externa verificada antes de promover. No se reimportaron filas ni se guardaron operaciones financieras productivas durante el humo; evidencia y límites en [VERIFICACION.md](VERIFICACION.md).

## Flete / costo de envío visible y corregible desde el pedido

- El detalle del pedido muestra los gastos `shipping_out` ya asociados, incluidos los importados, en **Acuerdo → Flete / costo de envío**. Permite registrar costos faltantes por guía o para un pedido sin guía y corregir el mismo gasto aunque el acuerdo esté cerrado.
- Usa el ID y la versión del gasto, no la versión del pedido. Conserva su identidad, pagos y fuente; las correcciones importadas exigen motivo y confirmación explícita de revisión. Una observación importada sin importe también se revisa antes de completarla.
- Este flujo registra solo el costo: no suma otro cobro al cliente, no selecciona una cuenta de pago ni inventa fecha. El cobro de envío acordado con el cliente sigue siendo un dato separado. La identidad estable evita duplicar el costo de un pedido sin guía.
- Sin migración ni nueva representación de costos: reutiliza la acción de gastos existente. Humo real de escritorio/móvil e invariantes de caja documentados en [VERIFICACION.md](VERIFICACION.md).
- Publicado el **7 de noviembre de 2026 (Bogotá)** como `allnutrition:release-206306367028`, misma imagen aceptada en web/scheduler. Aceptación nativa nueva: 1258 contratos y 48 E2E sin fallos/omisiones. Recuperación real de 56 tablas y edición compilada sobre clon comprobadas; interfaz productiva de escritorio/móvil y los 300 fletes cotejados con el original. Sin reimportación, migración ni cambios de caja. Los dos fixtures de temporización corregidos y el pase nativo rechazado permanecen documentados.

## Existencias desconocidas, cero explícito y avisos de agotamiento

- Pedidos manuales, guía inicial e importaciones permiten referencias sin conteo físico: conservan cantidades desconocidas y no descuentan un saldo supuesto. Un conteo positivo mantiene reservas/salidas; cero bloquea ventas nuevas hasta actualizar existencias. Contar después no vuelve a descontar hechos anteriores.
- La apertura física de importación es opcional. La revisión muestra correctamente el saldo guardado y el proyectado, sin descontar las salidas dos veces en pantalla.
- Avisos persistentes de agotamiento con anticipación configurable en días, semanas o meses de 30 días. Demanda neta de componentes de los últimos 30 días completos de Bogotá y disponibles conocidos; cero avisa inmediatamente, sin conteo o demanda no se inventa una fecha. Recordatorios independientes, sin correo/WhatsApp.
- Migración v9 amplía `alert_rules` y añade solo el default `stock_low` faltante, sin sobrescribir configuración. Respaldos v3 conservan reglas/acciones de producto y completan únicamente ese default al restaurar un respaldo anterior. Evidencia local y límites en [VERIFICACION.md](VERIFICACION.md); corte coordinado en [DESPLIEGUE.md](DESPLIEGUE.md).
- Publicado el 6 de noviembre de 2026 (Bogotá) como `allnutrition:release-f2b3aefc3393`, con migración v9 y la misma imagen aceptada en web/scheduler. Aceptación nativa íntegra: 1258 contratos y 48 E2E sin fallos/omisiones. Historial real aplicado: 300 pedidos/guías, 329 unidades y 19.321.000 COP, cero rechazos/omisiones, sin cambiar caja/recaudos ni la vigencia global de la política. Recuperación real, respaldo final y comprobación de 27.361 aserciones documentados en [VERIFICACION.md](VERIFICACION.md).

## Entrega integral publicada · 6 de noviembre de 2026

- Aplicación `cc37247` publicada como `allnutrition:release-b39d48b56e34`, sin reconstrucción tras la aceptación. El commit `16c78c9` sólo corrige el arnés E2E y documenta su procedencia.
- Migración social v7→v8 con recuperación real ensayada, respaldo final y escritores detenidos; tablas heredadas, esquema, sesiones y medios conservados, sin reiniciar PostgreSQL.
- Importaciones y Publicidad comprobadas en la interfaz productiva de escritorio/móvil. Meta API y navegador permanecen deshabilitados; no se aplicaron libros ni se crearon datos de negocio durante el humo.
- Vhost Nginx actualizado con límite ampliado sólo para el PUT canónico de piezas y recarga gradual; los demás dominios permanecieron intactos. Evidencia y límites en [VERIFICACION.md](VERIFICACION.md); recuperación en [DESPLIEGUE.md](DESPLIEGUE.md).

## Contratos E2E de navegación e importaciones · 6 de noviembre de 2026

- La matriz de navegación conserva los destinos, la selección responsive y la recarga sin fijar títulos de interfaz que no forman parte del contrato.
- El escenario de cancelación/Escape abre el alta mediante `section=orders&tab=imports&batch=new`; no depende de que el historial vacío tenga un único botón de alta.
- Corrección exclusiva del arnés de pruebas, sin cambios de aplicación ni reconstrucción del runtime. La aceptación del mismo binario y la procedencia de las puertas reutilizadas están en [VERIFICACION.md](VERIFICACION.md).

## Plazo del pase contractual ampliado · 6 de noviembre de 2026

- La aceptación permite tres horas para completar todos los contratos SQLite/PostgreSQL. El pase nativo anterior agotó 45 minutos mientras continuaban terminando casos seriales, sin alcanzar un resumen final.
- No se cambia ningún plazo SQL, prueba, permiso ni opción de durabilidad. Auditoría, E2E, recuperación y cierre del proyecto siguen siendo obligatorios antes de etiquetar una imagen; un pase parcial continúa rechazado.

## Compatibilidad del aislamiento Linux · 6 de noviembre de 2026

- El perfil seccomp admite `faccessat2` para la reapertura segura del runtime OCI moderno. `clone3` sigue bloqueado: devuelve `ENOSYS` en amd64/arm64 para conservar el fallback de hilos de glibc a `clone`.
- Reproducción nativa: el perfil anterior provocó SIGSEGV en `runc/libpathrs` antes del código de aplicación; la consulta de permisos aislada permitió `/bin/true`. El perfil mínimo corregido ejecutó Node, un hilo real e interacción DOM en Chromium con sandbox, UID 1000, capacidades eliminadas, `no-new-privileges`, raíz de solo lectura y sin red.
- No se añadieron permisos privilegiados ni se actualizó el runtime global. Esta comprobación de compatibilidad no acredita por sí sola una imagen de entrega.

## Compuerta de redes del scheduler · 6 de noviembre de 2026

- La aceptación exige exactamente `backend` y `social_egress`, de acuerdo con Compose. Conserva la imagen runtime comprobada, usuario `node` y ausencia de puertos publicados; una red adicional sigue rechazándose.
- Humo con contenedor y redes Docker reales: la comprobación anterior rechazó la topología prevista; corregida la aceptó y rechazó una tercera red. Se retiraron únicamente los recursos de ese humo. Esta comprobación no sustituye la aceptación integral nativa ni publica una imagen.

## Correcciones detectadas antes de la entrega integral · 5 de noviembre de 2026

- El healthcheck espera el PostgreSQL definitivo por TCP; no confunde el servidor temporal del entrypoint con disponibilidad para migrar. Se conserva la verificación TLS del consumidor y no se añaden reintentos de escritura.
- El respaldo respeta autorizaciones de fórmulas con alcance de hoja/campo, sin exigir una fila que ese alcance no contiene. Las resoluciones con fila siguen exigiendo número válido y procedencia; una corrección de celda no se convierte en autorización de toda la hoja.
- Regresión sintética reproducida antes de corregir: la restauración rechazaba la autorización de una sola hoja. Después, 43 contratos del libro aprobados en SQLite: rechazo atómico de referencias corruptas, restauración en revisión y tras aceptación, alcance conservado entre dos hojas y caché ausente todavía bloqueada.
- Las dependencias nativas se separan de las fuentes: FFmpeg compartido entre runtime/checks y Chromium cacheado antes del código. La primera instalación admite 90 minutos tras rechazar también el tercer candidato por timeout; no se omiten contratos ni se incorpora Chromium a web.
- PostgreSQL descarta conexiones cuando falla el rollback, también al cerrar snapshots; otra solicitud ya no puede confirmar escrituras pendientes de la anterior. La conexión de migraciones y el DDL v8 usan un plazo separado del runtime, sin reintentos automáticos ni cambios a sus guardas.
- Reproducción aislada antes/después con PostgreSQL real: la conexión anterior conservaba una escritura fallida y la siguiente la confirmaba; corregida, sólo persiste la escritura posterior. El snapshot también cambia de conexión al fallar su rollback. El DDL sintético revierte las 14 tablas y su función, conserva las 41 tablas heredadas y es idempotente; 22 contratos SQLite de migraciones aprobados.
- La aceptación retira también los contenedores one-off cancelados y exige cero recursos del proyecto, conservando la causa original si falla la limpieza. El quinto candidato aprobó las regresiones PostgreSQL pero agotó el plazo agregado antes de terminar; no se promueve un pase parcial ni se relajan los contratos.
- Las incidencias se detectaron con candidatos y clon de recuperación, sin corte ni importación del libro real. Aceptación integral y publicación del sucesor aún pendientes; detalle en [VERIFICACION.md](VERIFICACION.md).

## Importaciones claras y completas · verificación local · 4 de noviembre de 2026

- Historial separado del alta, con origen/estado/página en la URL y recursos de lista/catálogos independientes. Los fallos conservan la última lectura, identifican datos anteriores y permiten reintentar sin inventar un vacío.
- Guía única Archivo → Hojas y columnas → Revisar datos → Confirmar. Visitar no incluye hojas; columnas sin decidir bloquean la revisión. Propuestas, exclusiones, cortes, fechas y cancelación muestran todos los afectados en un diálogo específico; aceptar cierra antes de actuar, sin una espera que permita invalidar una decisión ya confirmada.
- La publicación del ID tras crear una importación ya no pasa por un descarte del workspace cuando falla la subida: conserva archivo seleccionado, error y guarda de salida. Reintentar usa el mismo ID y solo reenvía el archivo aún no recibido; no crea otra importación.
- Revisión centrada en pendientes y correcciones contextualizadas, con efectos y detalles progresivos. Filtros de filas admitidos, búsqueda privada por archivo y lectura parametrizada por hoja/fila exactas en el GET existente, sin endpoint, migración ni cambio contable nuevos.
- Importación parcial con autorización exclusiva en Confirmar, resultado distinto de éxito total y revisión nueva para recuperar pendientes sin repetir aplicados. Conflictos de versión conservan el borrador; actualizar estado, revisar y releer son acciones distintas. Descargas con disponibilidad y motivo por tipo.
- Superficie real comprobada en PostgreSQL descartable: historial de 23 registros paginado/filtrado con recarga y Atrás/Adelante; fallos de transporte de lista/catálogo; conflicto 409; archivo dañado; cancelación antes de concluir lectura y descarte solo tras respuesta real. Recuperación parcial: dos gastos finales de 1.000.000 y 2.000.000 unidades menores, sin duplicados, pagos ni cambios de caja.
- Original descargado idéntico byte a byte; preparado de la segunda aceptación limitado a su operación recuperada; archivo de pendientes con las tres coordenadas originales y el importe vacío conservado. Filas aplicadas de consulta durante una revisión parcial; guardado de configuración desde resultado completo sin actualizar la importación. Costos, obsequios y asignaciones explícitas continúan accesibles sin crear ventas ni productos por abrir sus controles.
- Vencimiento real de 46 archivos sintéticos en dos ejecuciones hasta `hasMore=false`, con máximo 25 por turno, solo en la base descartable y con scheduler detenido. Una revisión retomada tras aceptación parcial puede conservar estado `review` con `fileExpired=true`: la disponibilidad ahora determina su salida de consulta, sin acciones imposibles ni contadores de revisión presentados como hechos aplicados. Se comprobó también la transición desde filas abiertas mediante GET, sin cambiar estado/revisión aceptada ni escribir. Los dos gastos originales conservaron IDs/importes; pagos y caja siguieron en cero. Pendientes descargables sin original conservan coordenada e importe vacío.
- Compilación Next.js 16.4.3, 55 pruebas de importación y pase integrado de 14 E2E aprobados: 12 del libro y 2 de diálogos, en escritorio/móvil. Tras el último ajuste de vencimiento, las dos regresiones de parcial/filas exactas se revalidaron en escritorio/móvil: 4/4 ejecuciones aprobadas. Recorrido visual en escritorio/móvil, reflujo a 320/768 px y 720 CSS px en 1440 píxeles físicos a escala doble; teclado y retorno de foco comprobados. Solo libros sintéticos y entorno aislado; sin publicación ni acceso a hojas privadas o producción.

## Publicidad: conexiones, navegador, piezas y operación API/nativa · verificación local · 2–3 de noviembre de 2026

- Migración social v8 separada de la conversión histórica v3. Campañas, revisiones, entregas, operaciones y evidencia no modifican pedidos, gastos, pagos, inventario ni la revisión contable.
- Exportación comercial v3 con `socialVersion:1`; credenciales y controles excluidos. Restaurar conserva historia e IDs remotos, exige reconexión y bloquea campañas/medios hasta su comprobación. Restaurar una base no pausa anuncios en Meta.
- OAuth de servidor con cookie administrativa Strict, página puente del mismo origen, state de un uso ligado al administrador/sesión y custodia AES-256-GCM. Capacidades por recurso/tarea, revocación firmada, desconexión y eliminación local confirmada; instrucciones públicas en `/social-data-deletion`.
- Navegador privado con Playwright `1.63.0`, transporte HMAC/replay protection, exclusión entre visor y workers, sesión cifrada independiente, guardas de identidad/especificación y navegación. Chromium con sandbox, UID 1000, capacidades eliminadas, raíz de solo lectura y sin puertos públicos. El seccomp basado en Playwright permite `chroot` en el namespace no privilegiado, sin añadir capacidades al contenedor.
- Consumidor `--social-browser` separado del contable, una etapa por turno, leases de job/conexión y journal antes de enviar. Vencimientos futuros no mantienen el bucle activo; timeout o respuesta perdida exige lectura de reconciliación, nunca otro clic ciego. Heartbeats independientes para aplicación y navegador.
- Piezas privadas con cuota/reserva concurrente independiente, carga raw por streaming, JPEG normalizado y video H.264/AAC real con FFmpeg. Preview autenticado y enlaces derivados firmados; sin recorte creativo, audio inventado ni originales públicos.
- Copia separada de BD/volumen, verificación SHA-256 y reset físico bloqueado/auditado. Diagnósticos públicos preservados, datos OAuth privados rechazados y fences operativos fuera de DTOs/copias comerciales. El aislamiento de rutas Nginx mantiene el límite global y amplía sólo el PUT de video permitido.
- Borradores incompletos versionados y aprobación de especificación/derivado/previsión inmutables, con actor vigente, derechos y advertencias explícitos. Pauta con presupuesto total exacto COP/USD y una sola entrega; aprobar preparación no activa gasto ni finge `ready`.
- Cambio de cuenta/moneda invalida ámbito y aceptación; duplicar no reinterpreta importes entre monedas ni conserva fechas, previsión, IDs remotos o vínculos. Cancelar revoca sólo el trabajo local no enviado, conserva las redes ya publicadas y, con pauta emitida, exige pausa remota confirmada.
- Segmentación de mayores de edad, referencias oficiales reconsultadas o preflight nativo confirmado, radios explícitos y ubicaciones compatibles por red. Sin listas de clientes, condiciones de salud ni ampliación geográfica solicitada implícitamente; el comercio nutricional general no se confunde con una condición médica.
- Consumidor API integrado en el worker normal: publicación orgánica por red y preparación pagada PAUSED por etapas, con IDs persistidos y journal antes de cada POST. Agenda local, hijos antes de campaña, controles repetibles por requestId y estados corroborados por lectura; una fecha futura no implica actividad ni una fecha pasada finalización.
- Incertidumbre conservada tras pérdida de respuesta/lease; reconciliación de lectura, vínculo manual verificado o confirmación explícita de ausencia/riesgo, sin exactly-once. Cooldown por cuenta entre conexiones, Retry-After y backoff durables. La pausa segura no depende de pieza, aprobador original, previsión, hold ni flag de publicación.
- Presupuesto restante/fechas originales y configuración efectiva se vuelven a comprobar antes de activar/reanudar; ninguna excepción de gasto limitado en ubicaciones excluidas. Consentimiento de recuperación separado de la historia original y sin activación automática. IA declarada se bloquea en formatos API sin etiqueta oficial acreditada, nunca se silencia ni se sustituye.
- Preflight nativo `meta-ui-v2` con consentimiento de borrador privado, propuestas incompletas y búsquedas readonly; geografía estructurada y radios ligados al negocio. Validación de medio/configuración y adopción del mismo borrador sin recrearlo ni activar gasto. Texto, bienvenida WhatsApp, IA, mejoras, formato y ubicaciones se comprueban al validar, publicar, activar o reanudar.
- Controles nativos serializados por cuenta, prioridad de pausa, resolución manual y custodia mínima sin claves API. «Pausar y desconectar/borrar» conserva credenciales hasta prueba remota y exige reconsentimiento si cambió la evidencia; recibo sólo tras borrado efectivo. Recuperar un borrador no aprobado retira intenciones anteriores, sin ejecución automática. DTOs y respaldos excluyen fences y desconexiones operativas pendientes.
- Lectura canónica independiente por API/navegador: acumulado, ventanas y desgloses con moneda/zona/atribución/definición/precisión explícitas; última captura completa preservada frente a parciales, sin sumar alcance entre redes ni fuentes. Ratios sólo con operandos compatibles, errores/permisos no convertidos a cero.
- Export CSV/XLSX limitado y tabla virtualizada con cobertura verificable; lectura sin archivo multimedia ni requisitos de publicación. Cadencia durable, quince minutos entre consultas manuales, cooldown por cuenta y capacidades retiradas versionadas. Restore/reset retiran cursores ejecutables sin borrar mediciones históricas ni alterar contabilidad.
- Forecast `social-history-v1`: audiencia potencial separada de cuartiles comparables y escenario declarado; mínimo cinco campañas por métrica/definición, proyección racional, primeros horizontes orgánicos y aprobación inmutable. Datos insuficientes no producen cifras inventadas; no se analiza visualmente la pieza.
- Vínculos declarados de pedidos/gastos con versión, motivo, actor, auditoría y rectificación explícita, sin tocar etiquetas heredadas ni contabilidad. Reconocimiento/devoluciones/cobertura reutilizan informes mensuales; presupuesto, Meta, gasto registrado y pagos no se confunden. Retorno COP condicionado y contribución sin doble descuento.
- Rutas de forecast y vínculos con CSRF/origen, candidatos limitados sin datos de clientes y replay seguro de desvinculación. El respaldo valida también dinero tipado de comparaciones sin confundirlo con un importe escalar.
- Mejoras `social-improvements-v1`: siete reglas deterministas con evidencia, umbrales/cohortes y hasta cinco tarjetas. Evaluación del siguiente borrador con horizonte, KPI y criterio original compatibles; más presupuesto o volumen no equivalen a mejora.
- Análisis local durable integrado en el worker general, corte explícito, hash coherente e idempotencia separada por actor scheduler. Frescura comercial y generación en carrera preservadas; misma evidencia no duplica evaluaciones. Descartar exige motivo/versión; aplicar duplica sin gasto, fechas, aprobaciones ni referencias y exige el cambio aportado por el usuario.
- Área **Publicidad** integrada en navegación, tareas y URLs normalizadas; conserva Inicio/Pedidos/Caja/Más en móvil. Listados filtrables/paginados, piezas privadas con preview reproducible, conexiones/capacidades y resultados con evidencia/frescura explícitas.
- Editor de cinco pasos con guardado incompleto, segmentación verificada, total monetario único, fechas por zona, preflight nativo, estimación y aprobación congelada. Preparar pauta, activar, reanudar, pausar, resolver incertidumbre y recuperar restauraciones son acciones separadas; la vista no envía publicidad al cambiar de pestaña.
- Resultados reúnen capturas, comparación, cuatro magnitudes financieras, vínculos auditables y propuestas aplicables sin gasto. El cambio aportado por el usuario se guarda en el nuevo borrador; nunca se copia una aprobación ni se aumenta automáticamente presupuesto.
- Visor móvil ajustado al espacio disponible y cola única para capturas, teclado y verificación; evita colisiones contra la exclusión del runner. Se preservan las guardias de edición al aplicar una propuesta, el seguimiento local de intenciones inciertas y el historial al guardar en la misma URL. Valores, precisión, definición y motivos de las métricas se separan visualmente.
- Volúmenes sociales resueltos en runtime, fuera del trazado de Turbopack; `data` y `.env*` no se empaquetan como dependencias ni contexto Docker. Se mantienen validaciones de ruta, descriptor, hash y firma; no se sustituyen por excepciones para silenciar el build.
- Publicación y navegador permanecen deshabilitados por defecto. Las fixtures verifican estados y guardas, no permisos ni selectores actuales de Meta. No se publicó contenido en Meta real, activó gasto ni cambió producción. Evidencia y límites en [VERIFICACION.md](VERIFICACION.md).

## Combos privados, obsequios y validación de respaldo · publicada · 30 de octubre de 2026

- Desde Excel se pueden crear o vincular combos privados y obsequios de catálogo sin publicar la vitrina; cantidad del obsequio explícita, precio cero y costos/inventario de componentes reales. El permiso de pedidos del combo es independiente de su publicación.
- El respaldo admite alias de combos y procedencias históricas combinadas. Su validación reutiliza un índice de hojas por lote en vez de parsear el lote completo por cada observación/fila; no omite comprobaciones de autoridad o ubicación. Smoke sobre respaldo real restaurado aislado: validación completa y hash comercial conservado, sin escribir producción.
- Publicada en web y scheduler con `allnutrition:release-4d054869563c`, sin rebuild ni migración. Aceptación final: 682 contratos SQLite/PostgreSQL sin fallos/omisiones, 44 E2E y auditoría/caída/reinicio/restore aprobados. La imagen final validó también el respaldo real restaurado aislado; corte respaldado, tablas/esquema/medios conservados y PostgreSQL no reiniciado. UI productiva escritorio/móvil comprobada sin guardar ni aplicar el libro real. Detalle en [VERIFICACION.md](VERIFICACION.md).

## Pendientes al vincular productos · publicada · 30 de octubre de 2026

- Guardar un vínculo invalidaba la revisión y ocultaba los demás productos por resolver. La lista **Productos por vincular** ahora se obtiene de los diagnósticos durables del lote, descontando únicamente los vínculos guardados con alcance coincidente; no depende del preview ni de la página de filas visible.
- Permite vincular productos consecutivamente y retomar tras recargar, sin regenerar la revisión después de cada vínculo. La revisión anterior sigue inválida: se exige revisar de nuevo antes de importar. No crea productos ni aplica pedidos como efecto del guardado.
- Publicada en web y scheduler con `allnutrition:release-54dffbbf173d`, sin rebuild ni migración. Aceptación nativa completa: 672 contratos SQLite/PostgreSQL sin fallos/omisiones y 44 E2E; auditoría y caída/reinicio/dump/restore aprobados. Respaldo final y comparación de tablas/esquema/medios; PostgreSQL no reiniciado. UI productiva: 43 pendientes y 6 vínculos visibles en escritorio/móvil, sin guardar ni aplicar el libro real. Verificaciones e incidencia recuperada del helper de corte en [VERIFICACION.md](VERIFICACION.md).

## Vínculo de producto existente en Excel · 30 de octubre de 2026

- Separadas las acciones: **Guardar vínculo** persiste el producto seleccionado en el lote; **Guardar lote y crear producto** queda deshabilitada con una selección existente. No crea otro producto ni aplica pedidos.
- Los vínculos guardados muestran referencia y producto fuera de la revisión, sobreviven a la recarga y permiten editar la selección. Filtrar la búsqueda no borra el producto seleccionado; **Revisar datos guardados** valida el lote tras el guardado.
- Cancelar el alta separada devuelve al diálogo con referencia, motivo y búsqueda conservados, sin borrar vínculos previos. No requiere migración.
- Publicada en web y scheduler como `allnutrition:release-58b701b9dd7a`, sin rebuild ni migración. Aceptación nativa completa: 670 contratos SQLite/PostgreSQL sin fallos ni omisiones, 44 E2E escritorio/móvil y auditoría sin vulnerabilidades conocidas, además de caída/reinicio/dump/restore. Respaldo final, tablas/esquema y medios conservados; PostgreSQL no reiniciado. El libro real no se aplicó. Evidencia y límite de captura productiva en [VERIFICACION.md](VERIFICACION.md).
- La aceptación nativa completa conserva contratos y auditoría; su plazo agregado de contratos pasa de 30 a 45 minutos tras un timeout con PostgreSQL terminado. El pase anterior ya había consumido 29 min 27 s; no se omiten pruebas ni se modifica su resultado esperado.

## Subida Excel por Nginx · corrección productiva · 30 de octubre de 2026

- El proxy del dominio rechazaba libros mayores de 1 MiB con HTTP 413, antes del endpoint que admite 10 MiB; el borrador afectado permanecía sin archivo. Se agregó `client_max_body_size 10m` únicamente al vhost de All Nutrition.
- Verificado con libro sintético de 2.330.727 bytes detrás de Nginx: subida 202, lectura real de dos hojas y estado de revisión en escritorio/móvil. En producción, cuerpos de 1.520.289 y 10.485.760 bytes alcanzan autenticación; 10.485.761 mantiene 413. Recarga graceful validada, health 200 y otro dominio intacto; sin rebuild, migración ni importación del libro real. Detalle en [VERIFICACION.md](VERIFICACION.md).

## Next.js corregido e incorporación Excel publicados · 30 de octubre de 2026

- Next.js `16.4.3` exacto en manifiesto/lock, manteniendo React/React DOM `19.3.0` y Node 24; auditoría de dependencias productivas sin vulnerabilidades conocidas en ambas aceptaciones finales. No se rebajó el umbral ni se añadieron overrides.
- Aceptaciones completas local arm64 y nativa Linux/amd64: 670 contratos SQLite/PostgreSQL sin fallos ni omisiones y 42 E2E de escritorio/móvil, además de caída/recuperación, sesiones, reinicio, medios y dump/restore.
- Promoción conjunta de los ajustes recientes y Next, sin rebuild: web y scheduler usan `allnutrition:release-decc826bb156`. Migración v5→v7 con escritores detenidos, respaldo final privado y comparación congelada de las 41 tablas no-migrations; usuarios, sesiones, configuración, importaciones y medios conservados. PostgreSQL no se recreó.
- Vitrina e importador verificados en el dominio real, plantilla autenticada vacía y sesión previa conservada; se cerró solo la sesión propia de comprobación. **No se aplicó el libro real ni se crearon hechos comerciales.** Evidencia, versiones rechazadas y límites en [VERIFICACION.md](VERIFICACION.md).

## Verificador Docker: transporte HTTPS aislado · 29 de octubre de 2026

- Las peticiones HTTPS del controlador usan una conexión independiente (`agent:false`): los comandos Docker síncronos pueden impedir procesar el cierre de un socket inactivo y hacer que el pool predeterminado de Node 24 lo reutilice. Se conserva la validación de CA/hostname, los plazos y los errores; no se añaden reintentos ni se relajan comprobaciones autenticadas.
- Prueba de mecanismo aislada en Linux/amd64 y Node 24: el pool reutilizó un socket cerrado durante el bloqueo síncrono y devolvió `ECONNRESET`; sin pool, ambas peticiones devolvieron 200 con CA explícita. Esta prueba no sustituye la aceptación integral ni autoriza una imagen de producción.
- El E2E de pedido conserva hasta el cierre de página su interceptor ya liberado: retirarlo al recibir el guardado podía dejar sin respuesta las lecturas de catálogo iniciadas en segundo plano. El escenario aislado reprodujo el bloqueo al retirar la ruta y completó 40 recorridos manteniéndola; no cambian la aplicación, los plazos ni las expectativas del recorrido comercial.

## Incorporación del negocio desde libros Excel · implementación local · 28 de octubre de 2026

- Un solo importador para varias hojas, con catálogo inicial independiente del primer encabezado, errores localizados y perfiles v2 por hoja. Límites actuales y recorrido de uso en [README](../README.md#excel-e-informes). Propuestas, variantes, exclusiones, fórmulas y corte del nuevo archivo requieren confirmación; reutilizar perfil no reutiliza resoluciones, saldos ni autorizaciones de otra carga.
- Gastos reales de **Publicidad** y **Operación**, separados de **Otros**: filas ordinarias o campañas con cantidad × costo unitario exactos y total de comprobación. Registrar no crea pagos, cobros ni caja. La campaña comercial del pedido no es un gasto; el costo histórico de línea no cambia el catálogo. Informes separan publicidad/operación del margen de contribución.
- Apertura por conteo físico confirmado para pedidos nuevos, proyección de inventario v2 y decisiones auditables para hechos del día del conteo o sin fecha. Historia incluida no descuenta otra vez; pendientes reservan y movimientos posteriores afectan stock. Correcciones, reimportaciones y respaldos conservan apertura y clasificaciones sin fabricar existencias.
- Resoluciones de celdas, identidad independiente, vínculo de gastos, costos de líneas/componentes y observaciones de apertura; referencias canónicas por hoja/fila. Revisión inmutable y aplicación durable por operación, no por libro completo. Resultados parciales distinguen pendientes y omisiones; cancelar preserva lo ya aplicado.
- Descargas administrativas de original, copia XLSX ampliada sin reexportar hojas existentes, plantilla vacía y preparado con IDs/correcciones. El preparado admite asignaciones, componentes y observaciones; `declaredOrigin` es origen declarado, no autoridad de otro archivo. Los pendientes permanecen fuera de las tablas activas; no se truncan datos para ajustar límites.
- Migración transaccional **v7 después de v6** para categorías, con prerrequisito, idempotencia, rollback conjunto y conservación de relaciones/índices. El rollout requiere respaldo recuperable, migración con escritores antiguos detenidos y web/scheduler de la misma versión. **No se ejecutó migración de producción, deploy ni push en este pase**.
- Suite integrada actual SQLite/PostgreSQL, build Docker y E2E completo de escritorio/móvil aprobados. Regresiones de inspección/preview, asignaciones y autoridad informativa del preparado corregidas y verificadas sin relajar expectativas financieras. Evidencia y ejecuciones rechazadas en [VERIFICACION.md](VERIFICACION.md). **Sin aceptación de release ni actualización de producción**; bloqueo crítico de auditoría vigente.

## Asignación completa de columnas y seguro opcional · verificación local · 27 de octubre de 2026

- Catálogo compartido de destinos con tipo, efecto y ayuda. Asignación por posición con búsqueda, filtros, muestras completas y resumen; un solo diálogo accesible en escritorio/móvil, grupos de producto 1–50 y descarte explícito de columnas pendientes.
- Estados administrativo y de entrega separados: `PAGADA` no confirma entrega ni cobro. Tipo, referencia, anulación, notas, valores declarados/solicitados y campos adicionales llegan a revisión y consulta de solo lectura por fuente, con procedencia y autoridad por corte.
- Campos comerciales completos en pedidos nuevos y resolución autorizada con motivo para pedidos existentes, sin saltarse las restricciones posteriores al despacho. El destinatario observado en una guía no modifica por sí solo el pedido.
- `shipping_insurance` como gasto logístico opcional, migración transaccional **6** SQLite/PostgreSQL y fecha explícita del cargo. Ausente, desconocido, cero e importe sin fecha conservan significados diferentes; los valores declarado y a recaudar no se convierten en prima ni dinero recibido.
- Seguro integrado en contribución, **Transporte y seguros**, cobertura, declaraciones y deducciones por guía; sin pagos automáticos ni doble conteo. Respaldos v3 conservan observaciones, procedencia y primas/pagos reales.
- Perfiles heredados con destinos repetidos recuperables como borrador, sin perder columnas ni permitir guardarlos/revisarlos todavía inválidos. Los respaldos conservan ese estado pendiente sin admitir destinos desconocidos, posiciones repetidas ni nombres adicionales inválidos.
- Corregidos Escape sobre búsqueda no vacía y los límites Tab/Shift+Tab del selector; regresiones dentro del E2E existente. Smoke real a 1440×900 y 390×844, incluida reimportación idempotente, perfil heredado y 200 columnas.
- `Historial Guías.xlsx` revisado solo en SQLite privado: columnas inciertas conservadas como adicionales, sin inferir corte ni gastos; perfil reabierto y lote descartado antes de aplicar. **Sin publicación, push ni migración de la base real**. Evidencia y bloqueos de aceptación en [VERIFICACION.md](VERIFICACION.md).

## Cancelación de importaciones publicada · 19 de octubre de 2026

- Descarte del archivo local o guardado y cancelación durante carga, preparación, resolución, cola y aplicación. El control sigue disponible durante las peticiones; la creación aún sin respuesta se resuelve antes de cancelar su lote.
- Cancelación transaccional: revoca el lease y elimina el original privado, sin revertir grupos/liquidaciones ya confirmados ni modificar indicadores por cancelar. Conserva filas fuente, revisión aceptada y auditoría; ni el worker anterior ni una restauración reanudan el lote cancelado.
- La última operación confirmada impide cancelar aunque falte publicar el estado final. Una importación terminada con o sin excepciones tampoco admite cancelación después de revisar o reintentar pendientes.
- Respuestas tardías no restauran el archivo ni el paso anterior. El resultado cancelado conserva su URL y permite abrir **Nuevo lote**, también al cancelar antes de recibir el ID de creación. Las excepciones conservadas se explican como historial, no como una invitación a reanudar el lote.
- Migración de esquema 5 para SQLite/PostgreSQL, conservando datos y relaciones. Los respaldos admiten el estado cancelado y las huellas comerciales SHA-256 de productos en revisiones congeladas, sin aceptar huellas arbitrarias.
- Publicado en `origin/trunk` y en producción con `allnutrition:release-73620e997c62`, sin reconstruir la imagen aceptada. Web y scheduler comparten el mismo ID, con esquema 5.
- Aceptación nativa interactiva: 535 contratos SQLite/PostgreSQL y 36 E2E aprobados, sin omisiones; recorrido comercial por UI, cancelación real del fixture, rechazo al finalizar, reinicio 0→25→60, caída/recuperación y restore.
- La preparación descartable PostgreSQL admite 120 s únicamente para `TRUNCATE`, tras observar fsync lento antes de ejecutar tres escenarios. Se mantiene el límite SQL de producción de 15 s y no se relajan comprobaciones funcionales.
- Recuperación separada y corte conservaron exactamente las 41 tablas ajenas al marcador de migración, incluidas contraseñas, sesiones, productos y originales privados. Medios, configuración y proxy público intactos; no se reimportó ni canceló el archivo real durante el humo. Evidencia, respaldos e incidencias protegidas en [VERIFICACION.md](VERIFICACION.md).

## Publicación de importación recuperable y diagnóstico · 18 de octubre de 2026

- Publicado en `origin/trunk` y en producción con `allnutrition:release-1bc0af86a251`, aceptada nativamente antes del corte. Web y scheduler comparten el ID aprobado, sin rebuild.
- 510 contratos SQLite/PostgreSQL y 36 E2E aprobados, cero omisiones; recorrido comercial real por UI, reinicio 0→25→60, caída/recuperación y restore descartable. El E2E del resolver entra ahora explícitamente por «Nuevo lote», sin cambiar ni debilitar sus comprobaciones.
- El primer intento rechazó ese recorrido desactualizado; el segundo detectó una casilla «En atención» no marcada por el operador. Se conservó la evidencia y no se promovieron imágenes fallidas; la aceptación final comprobó el estado intermedio antes del aporte.
- Restauración real en clon y conservación exacta de 42 tablas durante el corte. Configuración, contraseñas y medios intactos; navegación/recarga del lote real, guía, sesión y móvil comprobados sin escrituras comerciales.
- El error histórico del lote sigue guardado y es legible dentro del panel; no se reimportó ni aplicó el archivo real durante el smoke. Evidencia, respaldos, rollback y límites en [VERIFICACION.md](VERIFICACION.md).

## Inventario: atribución estable de devoluciones · 18 de octubre de 2026

- Ampliación de alcance autorizada para resolver el fallo de la suite completa, separada de los commits de onboarding e importación.
- Las unidades despachadas ya atribuidas a devoluciones anteriores se reservan antes de asignar una devolución nueva. Un empate de instante o retroceso de reloj no permite que el orden de UUID robe esa atribución, provoque un 409 falso o descuente dos veces la misma salida.
- Se conserva el rechazo de rectificaciones que eliminan evidencia física de unidades ya devueltas. Sin cambios de caja, reglas comerciales, esquema, dependencias ni migraciones.
- Regresiones deterministas fallando antes y pasando después para devoluciones previas recuperables/irrecuperables y protección del despacho. Humo con APIs reales y reloj controlado; 15 contratos de inventario y 430 comprobaciones de la suite aprobadas, cero fallos, una omisión PostgreSQL. `check` y `build` correctos; evidencia en [VERIFICACION.md](VERIFICACION.md).

## Importación Excel: dimensiones reales, diagnóstico y reanudación · 18 de octubre de 2026

- Corregido el rechazo falso de encabezados en archivos cuya lectura parcial solo informa la portada: se obtienen las dimensiones reales de la hoja seleccionada sin confundirlas con la muestra.
- Errores estructurados de archivo, extracción y procesamiento se muestran dentro del importador, con ubicación y acciones cuando están respaldadas. Se evita el error de página completa y no se ocultan fallos internos tras reintentos indefinidos de disponibilidad.
- Revisión disponible solo después de terminar su generación; extracción modificada invalida revisiones y filas cacheadas. Las muestras desactualizadas pueden releerse sin cambiar artificialmente la configuración ni volver a subir el archivo.
- Entrada con lotes guardados y «Retomar lote» visible, archivo/configuración conservados al navegar o recargar y «Nuevo lote» explícito. El procesamiento de fondo no bloquea salir del panel.
- Verificación inicial local con `Historial Guías.xlsx`, 339 filas de seguimiento, saldo cero y positivo, y errores controlados. 59 contratos específicos aprobados; `check` y `build` correctos. El fallo de devoluciones detectado en la suite completa se resolvió con autorización, en la corrección de inventario independiente descrita arriba. La publicación posterior figura al inicio de este registro; sin cambios de esquema.

## Onboarding con datos previos y diagnóstico repetible · 18 de octubre de 2026

- Caja, productos y pedidos existentes se reconocen como realizados con motivos basados en los datos guardados; el resumen permanece visible al abrir la etapa final. Los pedidos previos permiten continuar sin repetir la confirmación inicial, sin debilitar las condiciones de caja, existencias o reglas vigentes ni afirmar que se revisaron estas últimas.
- Importar pedidos se identifica expresamente como opcional: ningún archivo o perfil es requisito para continuar o finalizar.
- El diagnóstico permanece disponible después de cada ejecución y de finalizar la guía. Usa el guardado real de pedidos manuales dentro de un `SAVEPOINT`, revierte todos sus efectos operativos y guarda únicamente el recibo ficticio por administrador, identificado con fecha e ID propios. Errores y último éxito se distinguen; no verifica pagos, checkout ni logística.
- Regresiones de reconocimiento, reejecución con fechas empatadas, fallo después de escrituras parciales y conservación de operación, informes, snapshots y Excel. Sin dependencias ni cambios de esquema; evidencia local, PostgreSQL y publicación posterior en [VERIFICACION.md](VERIFICACION.md).

## Puesta en marcha autónoma y progresiva · 18 de octubre de 2026

- Guía de inicio accesible desde Inicio: Caja → Producto → Pedidos → Prueba y listo. Sustituye el asistente de responsables/preferencias y guarda cada etapa para reanudar sin duplicar datos.
- Caja predeterminada editable, responsable vinculado al administrador y asignaciones automáticas cuando falten. Apertura real confirmada explícitamente; conserva cuentas existentes y no inventa sueldos, comisiones ni cobros.
- Primer producto dentro de la guía con nombre, precio y conteo físico; dirección corta automática y detalles opcionales. Vendible desde el panel sin publicar la vitrina ni exigir una fotografía.
- Reglas vigentes explicadas y confirmadas sin reescribir historia; finalización derivada de recursos reales. Agotar existencias después no bloquea la edición normal de preferencias.
- Pedido de práctica persistido y aislado de las tablas comerciales mediante un recibo de comando por administrador. Reutiliza validación y snapshots de catálogo, pero no puede cobrarse ni afectar informes, snapshots, Excel, caja, stock o numeración. No es requisito para finalizar.
- Directorio completo y capacidades avanzadas conservados bajo despliegues opcionales. Se mantienen guardas de cambios pendientes, foco y uso móvil; la guía no publica la vitrina ni conecta servicios externos.
- Revisión previa a publicación: un guardado confirmado renueva su identificador, pero conserva el de una respuesta incierta para reintentar. Cambiar o archivar la cuenta propuesta invalida la confirmación anterior de apertura. Los campos nuevos respetan los límites reales de 160 caracteres para producto y 150 para caja/responsable.
- Alta y preparación idempotentes y transaccionales, con helpers reutilizados por las operaciones habituales. Sin dependencias ni migración de esquema nuevas. Aceptación completa local y nativa, primer arranque PostgreSQL con práctica aislada y publicación real con `allnutrition:release-fd6be0fc71de`; evidencia, corrección de sincronización del E2E móvil y límites en [VERIFICACION.md](VERIFICACION.md).

## Unificación UI/UX de menús, acciones y atajos · 17 de octubre de 2026

- Navegación local compartida con `WorkspaceTabs`: botones nativos en escritorio y selector nativo en móvil, sin estado paralelo al propietario. Se migran Catálogo, Pedidos, Caja, Informes y Configuración; se retira la repetición de subtareas en la barra lateral.
- «Más» conserva las seis áreas y un directorio completo inicialmente plegado. «Atajos» explica únicamente combinaciones existentes. El lanzador usa foco real con flechas, Inicio/Fin y Enter/Espacio; Ctrl/⌘ K respeta campos, diálogos, composición de texto y operaciones en curso. Menú, lanzador y guía no se superponen.
- Títulos y encabezados identifican los 31 destinos, también mediante URL directa. Cambiar área/subvista enfoca su encabezado sin robar foco a búsquedas o filtros ordinarios. Iconos y estados de envío comparten significado y etiquetas.
- Listados con búsqueda y creación visibles, filtros compactos y chips que quitan solo su propio criterio y reinician página. Vacíos sin creación duplicada y recuperación hacia la acción real. Pedidos y Envíos ocultan sus paginadores cuando no hay filas. La búsqueda conserva filtros y evita sobrescribirlos con una captura antigua.
- Editores con campos antes de ayuda general, advertencias junto a su tarea, un solo anuncio pendiente y acciones contextuales. Las guardas conservan borradores al rechazar navegación y bloquean salida/segunda operación durante escrituras.
- Datos y publicación distingue el estado guardado de la selección pendiente: marcar la aprobación no anuncia una publicación antes de guardar.
- Caja e Informes muestran contenido útil en la primera pantalla móvil. Las listas de Caja reúnen filtros en un disclosure; Informes sitúa el selector de área antes de la consulta y conserva período/identidad al abrir un informe guardado. No cambia qué devenga, qué mueve caja ni cómo se revierten los hechos.
- Comisiones porcentuales con coma o punto y hasta dos decimales, convertidas exactamente a puntos básicos. Vacío o formato inválido participa en la guarda y bloquea guardar; cambiar a importe fijo o deshabilitar no deja una invalidez oculta. Sin redondeo ni cambios de regla histórica.
- Vitrina con menú móvil nativo, pedido vacío enlazado al catálogo, conteos separados de productos/combos y una sola recuperación del vacío global. Atrás restaura búsqueda, categoría y scroll aun sin BFCache, conservando estado de Next, tema y pedido. Se mantienen el límite 99, subtotal y mensaje de WhatsApp, sin enviar mensajes ni crear checkout.
- Tipografía operativa de al menos 14 px, campos de 16 px —incluido el selector de Excel sin override heredado— y áreas pulsables de 44 px. Se corrigen cortes de importes/acciones en tablas de 768 px y el contraste del rótulo sobre la cuadrícula pública, reutilizando la paleta existente, sin recortar envases ni cambiar recursos de marca.
- Contratos E2E de interacción ampliados. El verificador ejecuta el scheduler durante las pruebas de importación y conserva comprobaciones estrictas tras reservas; los contratos de observaciones no dependen del orden accidental de UUID con igual milisegundo. Sin cambios de API, esquema, autenticación, dependencias ni reglas financieras.
- Aceptación final Docker interactiva con código 0, 478 pruebas SQLite/PostgreSQL y 36 E2E aprobadas, escenario comercial desde UI, reinicio 0→25→60, caída/recuperación y respaldo/restauración. Matriz visual completa, teclado, temas y límites documentados en [VERIFICACION.md](VERIFICACION.md). Sin despliegue ni publicación real.

## Inventario conectado a Pedidos · 17 de octubre de 2026

- Productos sustituye disponibilidad manual por existencias físicas, reservas del servidor y unidades libres. El editor y los listados de escritorio/móvil distinguen conteo desconocido de cero. Combos y obsequios consumen sus componentes históricos.
- Pedidos reserva al guardar, ajusta al editar, libera al cancelar y descuenta las asignaciones efectivamente despachadas. Incluye despachos parciales, devoluciones recuperables/irrecuperables, reenvíos, rectificaciones e idempotencia, con transacción única y rechazo de sobreventa.
- Las devoluciones conservan su asignación física para que un despacho posterior no absorba unidades cerradas previamente. Los conteos y cambios quedan auditados; no se crean movimientos de caja ni se recostea el historial.
- Migración JSON 4 sin stock inventado ni descuento retroactivo. Respaldos v3 con `inventoryVersion:1`, normalización de respaldos anteriores y validación de reservas antes de restaurar. PostgreSQL exige migrar y reiniciar todos los escritores de la misma versión.
- Excel distingue cambios de inventario de cambios reales del catálogo al validar una revisión: varios grupos del mismo producto pueden reservar sin invalidarse entre sí, sin ignorar cambios de nombre, precio, composición o costos.
- Verificación: contratos SQLite y PostgreSQL reales, compilación productiva aislada y flujo UI/API con conteo, reserva, exceso rechazado, despacho parcial, devolución y cancelación. Detalle y límites en [VERIFICACION.md](VERIFICACION.md). Sin despliegue.

## Caja · orientación de tareas · 17 de octubre de 2026

- Las pestañas explicitan su contenido: «Resumen y cuentas», «Gastos y pagos» y «Sueldos y anticipos», junto a Movimientos y Liquidaciones. Cada vista mantiene su guía contextual.
- E2E recorre las cinco vistas y comprueba que la pestaña elegida y el destino contextual coincidan.

## Configuración orientada a tareas · 17 de octubre de 2026

- Portada con 11 entradas agrupadas en operación del negocio, vitrina pública, acceso al panel y primeros pasos. Acciones con verbo y objeto y descripciones que distinguen personas de usuarios, cuentas de caja de plataformas y condiciones públicas de seguimiento de envíos.
- Un único directorio sustituye la navegación duplicada de Configuración. Las subpantallas ofrecen retorno y selector de tarea; títulos de página y foco identifican el destino también al abrir una URL directamente.
- Cuentas del negocio tiene una vista propia con URL `section=business&tab=accounts`, reutilizando los formularios, preferencias y operaciones existentes. No requiere recorrer el asistente. Crear otra cuenta de plataforma y configurar avisos dejan de estar ocultos tras un desplegable adicional.
- Vitrina separa identidad, contacto, información de pago y publicación, con saltos a cada grupo, ejemplo vivo de WhatsApp y guardado explícito. Usuarios muestra primero las cuentas existentes y permite saltar al alta, aclarando el perfil único Administrador y la ausencia de invitaciones automáticas.
- Diálogos con acciones específicas, resumen de contenido desplazable por teclado y foco visible sin quedar debajo del guardado o del pie del editor. Se retiran estilos de Configuración sustituidos por módulos locales, sin cambiar las otras áreas.
- Verificación del tercer ciclo sobre compilación productiva y copia SQLite: 44 recorridos de pantallas, 104 de diálogos y 22 estados adicionales, con ratón/teclado a 390×844 y 1440×900. Cero incidencias de axe en los estados estabilizados, cero desbordamientos y cero escrituras API; las 42 tablas y sus 340 registros se conservaron. Evidencia, comandos y límites en [VERIFICACION.md](VERIFICACION.md).
- No se cambian lógica de negocio, permisos, endpoints, modelos, datos ni dependencias; no hubo despliegue.

## Administrador · continuidad de Mesa de trabajo · 17 de octubre de 2026

- Se retoma el tema cálido, los formularios agrupados y las guardas del rediseño anterior. No se sustituye por la identidad visual de la vitrina.
- Inicio incorpora «Todas las tareas»: 29 destinos agrupados por trabajo, accesibles en dos pulsaciones. «Más» y «Ir a…» incluyen los destinos secundarios; el lanzador encuentra también los nombres actuales de las secciones, con o sin tildes. La barra lateral muestra las tareas del área activa y el encabezado identifica la ubicación.
- Pestañas, listados y estados comparten jerarquía visual. Productos, obsequios, combos, catálogos, FAQ, mensajes, condiciones de envío y usuarios tienen agrupaciones e instrucciones propias; añadir o quitar componentes conserva un foco útil.
- Pedidos separa destinatario, referencias, preparación y hechos financieros/logísticos. El importador explica sus cuatro pasos. Caja distingue operaciones de cifras, e Informes agrupa origen, período y filtros sin ocultar cobertura ni datos incompletos.
- En móvil, el área desplazable queda entre las barras fijas. Los diálogos financieros conservan el pie de acciones visible mientras se desplazan sus campos; los importes vacíos no se describen como costos cuando representan saldos o movimientos.
- Verificación local sobre compilación y copia SQLite descartable: 60 recorridos de pantallas, 48 comprobaciones de diálogos y 16 flujos funcionales. No se modifican la tienda pública, APIs, autenticación, esquema de datos ni dependencias. Evidencia y límites en [VERIFICACION.md](VERIFICACION.md).


## Vitrina · octubre de 2026

- Inicio y fichas con imágenes ampliadas, tarjetas con precio y compra visibles, búsqueda y filtros conservados. Temas claro/oscuro con preferencia local y CSS aislado de administración.
- Selección de productos/combos, cantidades y subtotal durante la sesión de la pestaña. WhatsApp conserva el cierre comercial con un mensaje prellenado de referencias, cantidades y total; también siguen disponibles las consultas individuales.
- Agotados: consulta de reposición sin añadir al pedido. Sin cambios en precios, inventario, base de datos, autenticación, panel ni integraciones; sin checkout, pagos internos ni alta automática de pedidos.
- Refinamiento visual posterior: paleta marfil/carbón, jerarquía tipográfica más marcada, galería equilibrada para dos a cuatro referencias y producto destacado primero en móvil. Tarjetas, ficha, guía de compra, información comercial, cierre y pedido comparten el mismo lenguaje visual. Se mantienen o amplían las imágenes anteriores y se renuevan los textos de elección/compra sin alterar los contenidos editables ni prometer descuentos, urgencia o resultados.
- Identidad de gimnasio: Barlow Condensed ExtraBold local con licencia SIL OFL, titulares en alto contraste, etiquetas técnicas y marcadores gráficos deportivos. «Selección para tu entrenamiento» sustituye «En primera fila» sin afirmar ventas o popularidad no acreditadas; imágenes, temas, selección y datos del negocio se conservan.
- WhatsApp simplificado: la plantilla comercial se mantiene; el pedido usa una línea por referencia con cantidad y un solo total, sin volver a solicitar disponibilidad al final ni repetir importes unitarios/de línea. Las consultas individuales incorporan presentación y sabor para identificar la referencia, omitiendo los detalles que ya figuran en el nombre mediante comparación de palabras completas, mayúsculas y puntuación normalizadas.
- Navegación pública de documento coherente para inicio, productos, catálogos, combos y secciones: Atrás desde una ficha restaura el catálogo real y su posición, no solo la URL. Se elimina la mezcla de anclas nativas con transiciones `Link` que desincronizaba el historial; las rutas cargan documentos completos y los fragmentos no se concatenan. Al restaurar una página desde la caché del navegador, pedido y tema se sincronizan con sus valores guardados mediante `pageshow`, sin resucitar avisos de compra antiguos.

## Administración de negocio v3

- Corte a esquema/exportación v3 en SQLite y PostgreSQL; conversión v2 transaccional sin costos, vendedores, ventas ni caja inventados. Costos y composiciones históricos, dinero en centavos seguros y calendario Bogotá.
- Obsequios con componentes reales; pedidos con varias guías y eventos rectificables; recaudos, devoluciones y reembolsos separados. Liquidaciones parciales, retenciones, créditos, gastos, cuentas, anticipos, cierres y sueldos/comisiones sin duplicar salidas.
- Importador `.xlsx/.xls/.xlsb/.xlsm`: original privado inmutable, columnas por posición, resolución de identidades por cuenta, revisión congelada y grupos atómicos reanudables. Parseo aislado, límites de expansión y fórmulas sin ejecución.
- Inicio con cobertura, acciones y observaciones sustentadas; seis áreas y navegación móvil compacta; formularios financieros individuales, responsables sin login, guardas nativas y detalle sin modales anidados.
- Informes de seis periodicidades, consultas solo lectura, explicación de cada importe, snapshots inmutables y XLSX. Los agregados grandes se escriben como texto decimal exacto para distinguir centavos que Excel redondearía.
- Worker independiente con leases y heartbeat: devengos, alertas por episodio y reportes aunque no haya paneles abiertos. Acusar una alerta no corrige la condición; solo los hechos reales la resuelven.
- Respaldo comercial completo sin autenticación/leases; restore entre motores, validación atómica y lectura SQLite original sin migrarlo ni ignorar WAL. Imágenes fuera de la base siguen siendo una copia separada.
- `verify:docker --interactive` amplía el verificador existente sin reemplazar su ejecución automatizada, TLS, PostgreSQL real, E2E, outage ni restore. Evidencia y límites de esta actualización en [VERIFICACION.md](VERIFICACION.md). No implica despliegue v3 en producción.

## Antecedente: cambios v2 respecto de la base anterior

Base de datos: repositorio asíncrono común, adaptadores SQLite y PostgreSQL/Supabase, migraciones privadas, configuración .env y selección segura sin conmutación automática por caída. SQLite no se permite en Vercel.

Imágenes: el editor de Productos admite carga local JPEG/JPG, PNG y WebP (entrada máxima 10 MiB), optimiza a WebP de hasta 2400 px por lado y muestra una cuota de 1.000.000.000 bytes. El formulario agrupa los campos por tarea; después de una carga local muestra la vista previa y oculta el campo URL, que queda disponible bajo demanda. Los archivos se sirven por `/api/media/<id>` y persisten fuera de PostgreSQL. En desarrollo local el directorio predeterminado es `data/product-images` (ignorado por Git); en Docker el volumen `product_images` se monta en `/app/data/product-images`. Catálogos, combos, logo y comprobantes siguen usando enlaces/recursos estáticos; no hay conectores externos. Antes de migrar referencias locales antiguas `/api/media/...`, copiar también sus binarios o reemplazarlas por enlaces.

Pedidos: campos de destinatario y despacho de la Planilla, valores/fechas/referencia/comprobante de pago, control separado de pago y envío, transiciones propuestas y razones, historiales, idempotencia, instantáneas históricas y protección ante ediciones simultáneas.

Administración — «Mesa de trabajo»: tema cálido aislado en `/admin` y `/admin/login`; la vitrina conserva su CSS público. Navegación agrupada, barra inferior con «Más» en móvil y lanzador «Ir a…» mediante `Ctrl K`/`⌘ K`. Sección, búsqueda, filtros y página tienen URL normalizada y retorno seguro después del acceso; no se serializan formularios ni contraseñas. Back/Forward, salida y diálogos nativos protegen los cambios y las escrituras en curso.

El Inicio muestra colas reales de pedidos nuevos/en preparación y borradores por sección, sin ventas, stock ni métricas inventadas. Las cargas y errores son independientes; un guardado confirmado actualiza el registro y sus conteos antes de revalidar. Si esa lectura falla, se informa que el cambio sí se guardó; «Reintentar» repite solo la lectura, no la escritura.

Continuidad al editar: abrir o crear aplica la búsqueda pendiente antes de cargar detalle/dependencias y cancela su debounce. Esto evita que una búsqueda aún en espera invalide la apertura del pedido tras un clic rápido. El recorrido E2E comprueba la URL/filtro aceptados; el acceso espera la respuesta real de autenticación y la creación de pedido elige el CTA de su barra de herramientas.

Listados con tablas desde 768 px y tarjetas en móvil, filtros de pedido/pago separados y paginación del servidor. Los editores agrupan los campos existentes, ofrecen resumen vivo e índice interno y conservan validación, carga WebP, versiones, instantáneas históricas y registro manual de pago/entrega. Ante 409 se puede cargar la versión guardada de un registro existente tras confirmar descarte; una lectura fallida no reemplaza el formulario. El footer permanece fuera del cuerpo desplazable; en ventanas bajas la barra de filtros deja de ser sticky para no tapar acciones al ampliar la página.

Configuración agrupada con un único guardado y ejemplo de WhatsApp que no se envía. Acceso y alta de usuario permiten mostrar/ocultar la contraseña; después del alta se vacían ambos campos de contraseña. Se mantiene el único rol administrador. No se añaden CRM, captación, mensajes automáticos, validación bancaria, transportadoras ni inventario automático.

Operación: Node 24 y dependencias reproducibles con `npm ci` y lockfile incluido. Producción usa una VM Linux aislada con Docker Compose y PostgreSQL 16, detrás del Nginx existente del host; Caddy se conserva para staging/pruebas y la topología autónoma. SQLite local y Vercel/Supabase siguen como alternativas. `deploy:env` genera configuración privada por entorno; `verify:docker` verifica la imagen compilada y solo promueve un release si toda la aceptación aprueba. Despliegue remoto del 14 de octubre: `allnutrition:release-5791e836302c`, `amd64`, con respaldo y reversión de aplicación disponibles.

Seguridad de dependencias (13 de octubre de 2026): Next.js pasa de `16.3.6` a `16.3.8`, parche de seguridad de la misma rama, y `source-map-js` de `1.2.1` a `1.2.2` dentro de la dependencia de PostCSS. `package-lock.json` fija las versiones resueltas; no se añaden dependencias directas, overrides ni cambios de React. La auditoría local completa y la del runtime de producción dejaron de informar los dos paquetes vulnerables. Referencias: [release de Next.js 16.3.8](https://github.com/vercel/next.js/releases/tag/v16.3.8), [SSRF de Next.js](https://github.com/advisories/GHSA-cjq9-62q9-8jv4) y [DoS de source-map-js](https://github.com/advisories/GHSA-68fv-2mgg-jv7q). Evidencia y alcance en [VERIFICACION.md](VERIFICACION.md).

Seguridad PostgreSQL: CA en archivo mediante `DB_CA_CERT_FILE`, mutuamente excluyente con `DB_CA_CERT` inline, sin rebajar la verificación TLS. La migración `--provision-app-role` separa la conexión privilegiada del rol runtime limitado `allnutrition_app`; el adaptador sigue llamándose `supabase` y usa `pg` estándar. Se comprobaron rechazo de CA incorrecta, rechazo de TCP sin TLS y denegación de DDL al runtime.

Pruebas: reset PostgreSQL compartido y protegido por nombre exacto de base, autorización explícita y comprobación de la base conectada. E2E exige HTTPS localhost y PostgreSQL descartable previamente sembrado; no arranca un servidor de desarrollo ni recurre a SQLite. La aceptación sobre el contenedor compilado comprueba cookies seguras, CSRF/origen, conflictos de edición, privacidad/publicación, caída 503 y recuperación sin duplicados, persistencia de sesiones y restauración completa.

Corrección reproducida en PostgreSQL: búsqueda de guía de envío insensible a mayúsculas mediante `LOWER(tracking)`, manteniendo el contrato común con SQLite.

Resultado histórico del 29 de septiembre de 2026: `npm run verify:docker` terminó con código 0, 118 pruebas Node aprobadas sin omisiones, 12 E2E escritorio/móvil aprobadas y auditoría sin vulnerabilidades en aquella ejecución. El pedido de control de 119.000 COP conservó datos, historial, cuenta, sesión e idempotencia tras reinicio y respaldo/restauración. La verificación vigente del rediseño y los límites observados están en [VERIFICACION.md](VERIFICACION.md); la operación, en [DESPLIEGUE.md](DESPLIEGUE.md). No se acredita publicación remota, CI remoto ni un proyecto alojado en Supabase.
