# Despliegue — Node 24, Docker Compose y PostgreSQL

La arquitectura usa **un servidor Linux con Docker Compose: Next.js + PostgreSQL 16**. La producción actual reside en una VM privada detrás del Nginx del host; staging y la topología autónoma usan Caddy HTTPS con la misma imagen runtime. SQLite local y Vercel/Supabase siguen siendo alternativas, no la topología del Compose común.

La producción publicada es **https://allnutrition.wintimeapp.co**, en la VM privada `allnutrition-prod` (`amd64`) detrás del Nginx del host, según el apartado 5. Las imágenes `arm64` y los resultados locales de septiembre son antecedentes, no candidatos de producción. Cada actualización exige aceptación nativa del plan de impacto y verificar las identidades de las imágenes ejecutadas. Los resultados, CI y límites se registran en [VERIFICACION.md](VERIFICACION.md).

## Publicidad · esquema v20

- SQLite aplica v20 al abrir la base. En PostgreSQL, respalda y detén los escritores antes de `npm run db:migrate`; luego arranca web y planificador de la misma versión.
- Un respaldo con evidencia por anuncio declara `socialVersion:2`. Se restaura la revisión, piezas referenciadas e identificadores sin reanudar publicaciones. El respaldo comercial no incluye lotes, trabajos de generación, conversaciones ni credenciales; los archivos siguen en el volumen privado.
- La migración no habilita publicaciones. Para una prueba por API oficial, verifica medios sin IA, lectura por anuncio, segmentación, importes por grupo y facturación. Una autorización prepara en pausa; otra habilita el gasto. La API rechaza prepago o financiación cuya disponibilidad no puede comprobar. La vía asistida no prepara ni activa una selección con hipótesis mientras no pueda verificar todas sus filas; la pausa de emergencia se conserva.
- Las comprobaciones puntuales de estado de Meta no constituyen intervalos de actividad. Si no existe evidencia histórica de actividad simultánea de campaña, grupo y anuncio, Resultados da cifras y avisos operativos, sin desbloquear recomendaciones al pasar el tiempo.

## Candidato · Centro de envíos y webhook Heka v19

- SQLite migra automáticamente. En PostgreSQL, respalda, detén escritores del runtime anterior, ejecuta `npm run db:migrate` como propietario y arranca web y planificador de la misma versión. PostgreSQL no sirve web/scheduler sin v19. La migración no pide credenciales de logística, no habilita el webhook ni consulta proveedores.
- El respaldo comercial `shippingVersion:1` incluye fichas, medidas unitarias y preparaciones; respaldos anteriores se restauran con agenda y preparaciones vacías. No conserva las suscripciones, VAPID, las observaciones de novedades ni su cola. Para recuperación física, conserva juntos el dump y el volumen de secretos compartido (`INTEGRATION_SECRETS_DIR`). No regeneres sus claves sobre datos anteriores.
- El planificador requiere salida HTTPS para Heka y los servicios Push permitidos. Comparte con web la misma base, volumen de custodia y `APP_URL` con el origen HTTPS público estable. En iOS, añade el panel a la pantalla de inicio antes de conceder permiso al dispositivo. El aviso de prueba se rotula **Pruebas** y nunca lleva guía, destinatario, importes ni solución.
- **Sin conectar** permite agenda y preparación, pero no cotizar; **sin cobertura** es una respuesta de tarifa, no una desconexión. **Sin permiso de novedades** requiere verificar la llave y el rol `seller`. **Sincronización atrasada** conserva el último estado; verifica el heartbeat, la salida HTTPS y la cuota antes de volver a configurar credenciales.
- El sondeo alterna abiertas/resueltas, hasta 50 por página, con pausas tras límites o indisponibilidad. La base coordina leases y deduplicación; el ritmo al día es aproximadamente un minuto. La entrega Push se encola por evento/dispositivo con reintentos acotados; 404/410 retiran el dispositivo. Para comprobación externa usa un dispositivo voluntariamente suscrito y novedades sintéticas en HTTPS de pruebas; el transporte sintético o una inyección local en Chromium no prueban la recepción por Internet.

### Aviso firmado de Heka (opcional)

- **Configuración → Proveedores de envíos → Heka · API oficial → Webhook de Heka**. Con autorización de All Nutrition, guarda el secreto vigente (`whsec_…`) de la cuenta oficial conectada. Se cifra con la custodia privada y no se devuelve en pantalla ni viaja en el respaldo comercial. No hace falta editar variables del servidor. Cambiar la llave API o el entorno invalida el secreto anterior; se debe guardar el del entorno conectado.
- El botón de prueba de Heka envía `webhook.test`. Un **204** confirma la firma del cuerpo original y la llegada al receptor; no consulta Heka ni crea novedades, guías o notificaciones. Una firma no válida o vencida devuelve **401**. Se admite un desfase de hasta 5 min hacia el futuro y una antigüedad de 1 h en el timestamp de entrega.
- El receptor HTTPS usa `POST /api/shipping/heka/webhook/test` o `POST /api/shipping/heka/webhook/production`; sin secreto para la conexión responde **404**. Tras persistir un evento de guía firmado o reconocer un duplicado devuelve **204**, sin conservar el cuerpo. El planificador verifica la guía con la API oficial. Solo un evento real de guía verificado habilita respaldo diario de guías, estados y novedades para esa conexión. Una prueba `webhook.test` no modifica la cadencia. Se vuelve al sondeo habitual al retirar o cambiar el secreto, perder evidencia o pasar 48 h sin un nuevo evento verificado. No concilia recaudos ni registra pagos.
- Si Heka solo admite un destino, deja `https://allnutrition.fnstudio.cloud/webhooks/heka` hasta tener la autorización, el secreto vigente por un canal privado y el receptor desplegado. Para una prueba temporal acordada, cambia solo la URL, envía la prueba, verifica el 204 y vuelve de inmediato a la URL de FN Studio. Mientras esté cambiada, FN Studio no recibe esos avisos; al revertir, el Centro vuelve a depender del sondeo. Para recibir avisos permanentemente en ambos sistemas, hace falta un reenvío autorizado desde el destino único o soporte de múltiples destinos en Heka.
- Desde la novedad o guía de producción con vínculo local exacto puedes abrir **Caja de este envío**. El cobro directo, la recepción de liquidación y el pago de gastos usan los formularios existentes y requieren confirmación de dinero efectivamente recibido o pagado. La liquidación muestra solo líneas vinculadas a este envío; ningún evento logístico escribe en Caja.

## Versión vigente · Heka y Publicidad v15 · 19 de noviembre de 2026 (UTC)

Producción: `e5892e9ce24e1c780309bb8313f540a76f61f748`, [deployment 7900370671](https://github.com/HenderOrlando/allnutrition/deployments/production), aceptación [44404578061](https://github.com/HenderOrlando/allnutrition/actions/runs/44404578061). Esquema **15**: marcador y tres tablas Heka con permisos de aplicación verificados. Se recrearon web, planificador, trabajador y ejecutor de navegador; PostgreSQL conservó el contenedor y la hora de inicio.

Desde un checkout limpio del candidato, ejecutar `npm run deploy:production -- --dry-run <sha40>` y, si se aprueba el plan sellado, `npm run deploy:production -- <sha40>`. El operador mantiene los servicios sin impacto; una migración exige ensayo de recuperación y respaldo final cifrado fuera de la VM antes del DDL. La auditoría semanal corre en un invitado aislado los **domingos a las 03:17 hora de Bogotá (08:17 UTC)**; su estado se consulta con `npm run deploy:production -- --status`.

**Candidato de estudio v16 (sin corte productivo):** `npm run db:migrate` agrega `social_creative_threads`, `social_audience_requests` y `social_generation_jobs.thread_id` después de v15, en una sola transacción. En PostgreSQL, aplica DDL como propietario de migraciones; `allnutrition_app` conserva solo `USAGE` de esquema y DML sobre las tablas nuevas, sin DDL ni propiedad. Los trabajos anteriores conservan `thread_id=NULL`; los hilos y solicitudes de audiencia no viajan en el respaldo comercial. Para recuperación integral, conserva la copia física cifrada y los volúmenes privados de medios y custodia.

## Antecedente · Publicidad v14 · 17 de noviembre de 2026 (UTC)

Producción: **https://allnutrition.wintimeapp.co**. Aplicación `7af05b7303c38471554e33db2c39d5c5be3043c2`; suplemento de configuración `4992bba17f611096cef281e4bdb8d1103f371e6f`. Web inició `2026-11-17T02:57:47.748005221Z` (16 de noviembre, 21:57 Bogotá). Aceptación completa del suplemento: `2026-11-17T03:31:10.735Z`.

| Artefacto | Identidad verificada |
| --- | --- |
| Web, planificador y trabajador de navegador | `allnutrition:release-1edf00d36941` · `sha256:1edf00d36941a065cd51255ea929749da92be45bfa4dc26f78a4af604fd6b05f` |
| Ejecutor de navegador | `allnutrition-social-browser:release-ac109ca45d99` · `sha256:ac109ca45d9966d4ad7e8f61e4ce2bab8429d2189eea292f145a9f9e62caa8e6` |
| Fuente sellada, 502 archivos | USTAR SHA-256 `d2f018a847f5affa41985fe6c5b08de5fd0371e2b25220b6651061c5aefadfbe` |
| Manifiesto de fuente | SHA-256 `ff99ce4e76a74eecb3d1d475d925f802617c4b5f547a68c3a17e23ce4fdffa72` |
| Archivo de imágenes Docker | 974854557 bytes · SHA-256 `fd7511f90e66388194cd9d13419f7fe6a48fee585ff6062a35d7f617ddc9cacc` |
| `compose.yaml` con Productos de solo lectura | SHA-256 `6888cf8611728ce573beff4b7277bbfa67de8e026bed0e32b8e053027607957f` |

Linux/amd64, Node 24.22.3, UID 1000, Next 16.4.3. Esquema **14**, **72 tablas**. Migración productiva ejecutada una vez, sin semillas, reinicio de PostgreSQL ni reimportación. El contenedor PostgreSQL conserva identidad `08d1036ebee04d5e885194f348f05c8e686b704515af4d553f167c067fe690e1` e inicio `2026-09-30T04:08:44.306142093Z`.

El suplemento monta `product_images:/app/data/product-images:ro` únicamente en el planificador, además del montaje ya existente de web. Sonda y proceso real comprobaron cuatro archivos idénticos; solo se recreó el planificador. No cambia las imágenes publicadas, el esquema ni el aislamiento del trabajador de navegador.

**Aceptación excepcional autorizada:** CI completa de la aplicación (72/72 E2E), contratos SQLite/PostgreSQL nativos ya aprobados, 17 controles complementarios y tres escenarios focales nativos sobre la fuente sellada original. La ejecución nativa completa original terminó 71/72 por una espera de `load` tras login; no se oculta ese rechazo ni se declara otra ejecución completa aprobada. La corrección experimental del ayudante no se aplicó y se descartó. Detalle y límites en [VERIFICACION.md](VERIFICACION.md).

Interfaz productiva observada en escritorio/móvil, HTTPS 200, cuatro imágenes de Productos decodificadas, cero mutaciones, errores JavaScript e inferencias. Consentimiento de coste sin marcar. Ali preservado; Meta sin configurar. No se comprobaron proveedores reales mediante generación pagada, publicación ni envío de eventos.

### Recuperación de esta versión

Raíz privada del servidor: `/home/allnutrition/ali-recoverable-20261116T200719Z-7af05b7`. Custodia local: `.test-data/advertising-release-20261116T200719Z-7af05b7`. Se conservan manifiestos, pruebas, capturas, fuente, archivo Docker y copias cifradas; la clave `backup-wrap.key` y `unwrap-backup.mjs` permanecen separados de los artefactos cifrados y no deben publicarse. Doce artefactos finales fuera del servidor fueron verificados por hash y descifrado autenticado.

| Copia | Bytes | SHA-256 |
| --- | ---: | --- |
| Ensayo v13, restaurado y migrado dos veces en clon | 15309504 | `b31c776af3bb8d54816fb75cc9ecb9d0e0ce96e82e1e4f322c5c0cb4e4b26bd5` |
| Copia final v13 congelada, catálogo legible | 15309499 | `72994eb38d3b33f73dd7c9ea474b30c8aae741833ca62ce84a54b1a205833236` |
| Fuente/configuración anterior al corte | 7792640 | `2a2be39b8cc3571972f2b9dc0a7a065041e656d11f6e6a83a511691be5cc19fd` |
| Cuatro medios de Productos | 501760 | `4ed0f12b2696ccb16d3fa51e4c33c431e90e57606d777acff46ee774ea7d46f1` |

La copia final no se restauró nuevamente: la prueba de restauración corresponde al ensayo identificado arriba. Las imágenes anteriores se conservan, pero no se verificó su compatibilidad con v14. No efectuar un descenso automático ni restaurar v13 sobre hechos posteriores: decidir recuperación preservando datos, medios y custodia generados después del corte. Los trabajos de generación/análisis privados no viajan en el respaldo comercial; usar la copia física y los volúmenes correspondientes.

Se retiraron credenciales/sesiones temporales, medios extraídos de clones y TLS sintético propios; operadores archivados, sin retirar respaldos ni volúmenes productivos. Disco autorizado ampliado en línea de 60 a **100 GiB**, sin reiniciar VM/PostgreSQL. No se modificaron Nginx, DNS ni firewall.

## Antecedente · Ali v13 · 13 de noviembre de 2026

**Versión anterior, 13 de noviembre de 2026 (Bogotá):** web, scheduler y consumidor navegador usan `allnutrition:release-36c097882f8a`, ID `sha256:36c097882f8a97dc5f518d2962d5224b506faa5df22bddf74f6aed8519626b6d`, Linux/amd64, Next `16.4.3`, Node runtime `24.22.3`, UID 1000. Runner `allnutrition-social-browser:release-7aa58d58f78e`, ID `sha256:7aa58d58f78ea67cd4fdaaa40fa8e030af4474441c253b751e6135873cdb6b7f`. Web arrancó a las **10:06:24 UTC / 05:06:24 Bogotá**; aceptación productiva final a las **10:12:33 UTC / 05:12:33 Bogotá**. Son los mismos IDs aprobados, sin rebuild al promover.

Código de aplicación `ddd03e6e9f4a55c97d88cc6d30a64cb59cb30851`, **477 archivos sellados**, USTAR SHA-256 `4dc83d4f5797d0f79eeef6a6ae1295380dda20e1091f87302ea41f49610daf9f`, manifiesto `279711cbba9a4a055eddedac574f8fb3304687a37e33da28fb3ca52ee0e7311b`. Archivo de ambas imágenes transferido y comprobado: SHA-256 `8d8dbaa7c9db85ee3230a0df6d896610e30f9749b828e35033c51a0a6f4c1cac`, 971.826.473 bytes. El commit documental posterior registra el corte y no cambia las imágenes.

Aceptación nativa **nueva y completa**: **1859 contratos**, **72 E2E** y **17 compuertas**, sin fallos, cancelaciones ni omisiones; auditoría de producción sin vulnerabilidades. El E2E de Ali también comprueba límites de controles y legibilidad del endpoint móvil. Runner aislado y sandbox real en la VM aprobados. El rechazo inicial, el primer corte con revisión visual pendiente y el candidato retirado se conservan separados en [VERIFICACION.md](VERIFICACION.md); no se reutilizaron contratos anteriores.

Producción conserva **esquema 13**, marcadores 2–13 y **69 tablas**. La migración v11→v12→v13 se completó en el primer corte de este día; esta promoción correctiva **no ejecutó migración ni DDL**. Antes se restauró un respaldo real v13 en clon privado y se validaron ambos runtimes, exportación comercial completa, credencial API existente, permisos limitados, TLS, medios y repetición idempotente de la migración únicamente en el clon. Para el corte final se detuvieron juntos web, scheduler, consumidor navegador y runner; el respaldo congelado y sus doce artefactos externos cifrados se verificaron antes de cambiar fuentes/selector. PostgreSQL mantiene su contenedor y proceso desde el 30 de septiembre; sin setup, seed, reset ni reimportación.

Material privado: `/home/allnutrition/ali-recoverable-20261113T060651Z-ddd03e6/`. Dumps `0600`, catálogo legible, snapshot exportado y copias externas comprobadas:

| Copia v13 | Bytes | SHA-256 |
| --- | ---: | --- |
| `rehearsal-capture/production.dump` — restaurada y validada con ambos runtimes | 13.363.557 | `c1ce1f4acfb4b8fc109180197b61688eb762bcac1a52e7446bae8fc9e59ddfa2` |
| `final-capture/production.dump` — final congelada; no restaurada nuevamente | 13.363.669 | `55109cedfc4e560d9b0bb15222d5d57d1d757f760a9bb26bdf3413543d449304` |

En `final-capture/`: fuentes anteriores `source-backup.tar`, 7.792.640 bytes, SHA-256 `5d1e3afcfeca59173d712e139ba0fb2c67798d24ce64ea3c7ed74fbf52744330`; selector anterior `selector-backup.txt`, 114 bytes, SHA-256 `8a5f97ab4016d51c560b1aa51dccfd708bbb4fd34933d77a7426253d523c76e4`; cuatro WebP en `product-images.tar`, 501.760 bytes, SHA-256 `4ed0f12b2696ccb16d3fa51e4c33c431e90e57606d777acff46ee774ea7d46f1`. Medios sociales vacíos y custodia privada existente preservados.

Fuera de la VM: `.test-data/ali-release-20261113-r4/rehearsal-offhost-encrypted/` y `final-offhost-encrypted/`, con diez y doce artefactos **AES-256-GCM** respectivamente; SHA-256 y descifrado autenticado verificados. Conservar también `backup-wrap.key` (`0600`, separada de los archivos cifrados y nunca subida al servidor), `*-offhost.json`, `manifest.json` y `unwrap-backup.mjs`. **No borrar ese material con los temporales de pruebas.** La base comercial exportada no contiene OAuth, conversaciones ni workspaces; su recuperación exige el dump privado y la custodia correspondientes.

Las 69 tablas conservaron sus filas/esquema al promover; luego solo variaron trabajos y la sesión propia cerrada por el humo. Exportación comercial completa preservada, SHA-256 `62570f23a1dedd5b2f38ff935f9721b2a37e84e77b951b0ee3512565fd178ca0`. HTTPS **200**, sesión anterior válida, ambos heartbeats frescos, logout propio **200** y acceso posterior **401**, sin eliminar otras sesiones. Env/TLS mantienen bytes y permisos; vhost Nginx comprobado antes/después con SHA-256 `789deae90ef1d49e99b82af1b394368a65aa12172d5baf7eed879e152d6ed474`. No se cambiaron DNS ni firewall.

Revisadas seis capturas reales de Ali en escritorio **1440×900** y móvil **390×844**: configuración, OAuth sin guardar y panel. Controles contenidos, endpoint legible, sin errores JavaScript ni desbordamiento horizontal; ocho superficies de Ali, Meta, Heka y Publicidad aprobadas. La inspección OAuth se descartó y la configuración guardada permaneció idéntica. El humo UI no emitió mutaciones ni inferencias reales; login/logout propios fueron las únicas operaciones de autenticación.

Ali conserva la **APIKey existente y su estado habilitado**; Google OAuth está implementado pero **no configurado en el servidor**, y no se autenticó una cuenta Google real. Meta sigue sin configurar/deshabilitado y Heka sin conexiones; sin publicar, pagar ni ejecutar operaciones externas. El proveedor sintético acredita protocolo/recuperación, no calidad de un proveedor real.

Clones, proyectos y constructor aislados retirados. Copias temporales de env/TLS/custodia y tokens propios eliminadas; operadores archivados y retirados, conservando únicamente las utilidades necesarias para descifrar los respaldos. Se conservan artefactos, fuentes/imágenes, caché privada npm/Chromium y toolchain Node 24, sin prune global ni cambios en recursos ajenos. La imagen anterior `allnutrition:release-efbce5dcdcf9` y su runner `allnutrition-social-browser:release-e7512648c941` quedan como material de recuperación sobre v13: no restaurar ni degradar automáticamente, y validar primero una combinación aislada que preserve hechos posteriores al respaldo.

**Antecedente — primera publicación de Ali e integraciones, 12 de noviembre de 2026 (Bogotá):** web, scheduler y consumidor navegador usaron `allnutrition:release-7732df7a8764`, ID `sha256:7732df7a87648f184fb1c15665046ba8ca05a2bcbafdf93295566138fdc2e2fe`, Linux/amd64, Next `16.4.3`, Node runtime `24.22.3`, UID 1000. El runner usó `allnutrition-social-browser:release-479fcf96432b`, ID `sha256:479fcf96432bdad825b19c280e0513029e0f739181ee12f2b994c45daac3f2e9`. Web arrancó a las **13:31:09 UTC / 08:31:09 Bogotá**; aceptación productiva final a las **13:45:09 UTC / 08:45:09 Bogotá**.

Código de aplicación `60ec380af64935162c95d7050c32c1bc173020ca`, **452 archivos sellados**, USTAR SHA-256 `67819cc14556efaea92fc4569f62c30f107b351911dfd93996fa24126a0a5d98`, manifiesto SHA-256 `2e58f832758227bd6ad20e64556b285971c3fa272b7d9725074e89e63c7ef494`. Los commits posteriores de sincronización E2E y documentación no reconstruyen ni cambian la imagen. Ambas imágenes se transfirieron y comprobaron por ID.

Aceptación **compuesta con autorización expresa del usuario**: 1745 contratos nativos previamente aprobados, 70 E2E nuevos y las 17 compuertas completas; el rechazo original permanece separado. No se afirma una segunda ejecución completa de contratos. Runner y VM comprobaron sandbox real; claves privadas, control firmado, aislamiento y continuidad de ambos workers aprobados. Evidencia, excepción y límites en [VERIFICACION.md](VERIFICACION.md).

Producción migró **v9→v10→v11**, con repetición idempotente: marcadores 2–11 y **65 tablas**. Antes se restauró un respaldo real en clon privado y se ensayaron ambas migraciones, exportación completa, permisos limitados, TLS y medios. En el corte se detuvieron los escritores anteriores; el respaldo final consistente y sus nueve artefactos quedaron verificados fuera de la VM antes de migrar. PostgreSQL conserva su contenedor y proceso; no se ejecutaron setup, seed, reset ni reimportación.

Material privado: `/home/allnutrition/ali-production-20261111T174020Z-e50a3a-r5/`. Dumps `0600`, catálogo legible y copias externas comprobadas:

| Copia | Bytes | SHA-256 |
| --- | ---: | --- |
| `rehearsal-capture/production.dump` — restaurada y migrada en clon | 12.944.683 | `dc6b1d683f3c8ddabd338149bf34cc9a5db2da98904fc53fa6513f18bfbdc450` |
| `final-capture/production.dump` — final congelada; no restaurada nuevamente | 13.318.268 | `927d65b2545dc911fcd7d8ec0368c4a9ee30ffc1bdf4a51e584c53493121e6d5` |

En `final-capture/`: `source-backup.tar`, 5.867.520 bytes, SHA-256 `1dc5fd47cd46ead2f20a31566be438932f65823d38c3a2d07d6cba38808460df`; `selector-backup.txt`, 44 bytes, SHA-256 `b605ff7f99d5d50e51b81931a4b570a503d70faf2717a0f6352ec72ab0b637ab`. Cuatro medios en `product-images.tar`, 501.760 bytes, SHA-256 `4ed0f12b2696ccb16d3fa51e4c33c431e90e57606d777acff46ee774ea7d46f1`; `social-media.tar` está vacío. Copias verificadas en `.test-data/ali-production-20261111T174020Z-e50a3a-r5/final-offhost/`, fuera de Git.

Se conservaron todas las filas comerciales, 300 pedidos y guías, medios y exportación completa; hash comercial final `62570f23a1dedd5b2f38ff935f9721b2a37e84e77b951b0ee3512565fd178ca0`. Sesión anterior al corte válida; logout propio y API posterior `401`, sin eliminar otras sesiones. `.env.server.local` y TLS conservaron bytes/permisos; Nginx conserva su SHA-256. Solo el selector cambió a las dos imágenes aprobadas. No se cambiaron DNS ni firewall.

En esa publicación, Ali, Meta y Heka quedaron **sin configurar ni habilitar**: sin clave Ali guardada, conexiones Heka vacías y custodia sin inicializar. El humo real fue de solo lectura, sin mensajes al proveedor, publicación, pagos ni operaciones Heka. Conservar `allnutrition:release-f0474580c564` como material de recuperación, **no asumir rollback compatible con esquema 11**. No degradar ni restaurar automáticamente; validar primero una combinación aislada que preserve hechos posteriores al respaldo.

**Antecedente — Informes y Publicidad guiados, 8 de noviembre de 2026 (Bogotá):** web y scheduler usaron `allnutrition:release-f0474580c564`, ID `sha256:f0474580c56463e900e7db3ba42461012b493dc1b24b24e0a7aab96d48891a49`, Linux/amd64, Next `16.4.3`, Node `24.22.2`, UID 1000. Promoción exacta sin rebuild a las **21:34:42 UTC / 16:34:42 Bogotá**.

Código de `8d50431ed5e5af60887fa3d5ab9eaba112d6f4d3`, publicado en `origin/trunk`, con **361 archivos sellados**, paquete USTAR SHA-256 `dab440cc5e4f9f295a5793aaa2b6e6cc897231e0876491ff01e15c16783f03ab`. Aceptación nativa nueva `d62da00fae9c1e23`: **1268 contratos sin fallos/omisiones y 64 E2E aprobadas**, más las 17 compuertas oficiales. La imagen se transfirió y comprobó por ID, sin reconstruirla. Las novedades son de interfaz/navegación de Informes y Publicidad; dependencias, build, SQL y migraciones permanecen iguales.

Se restauró un respaldo real en clon privado y se validaron exportación completa, repetición sin escrituras, TLS, rol limitado y medios con ambos runtimes. El humo compilado conservó las 54 tablas ajenas a autenticación. Antes de promover se detuvieron web/scheduler y se tomó el respaldo final consistente con snapshot exportado; su copia externa se verificó antes de cambiar únicamente `APP_IMAGE`. Se conserva **esquema 9**, marcadores 2–9; no se ejecutó migración ni se reinició/recreó PostgreSQL. Las 56 tablas/esquema permanecieron exactas al arrancar web; después solo variaron `job_runs` y la sesión propia cerrada tras el humo.

Material privado: `/home/allnutrition/guided-reports-ads-20261108T175554Z-fdc5da/`. Los dumps tienen modo `0600`, catálogo legible y copia fuera de la VM comprobada:

| Copia | Bytes | SHA-256 |
| --- | ---: | --- |
| `rehearsal-capture/production.dump` — restaurada y validada con ambos runtimes | 11.451.270 | `4692828cc05b099d86898d11d510608b1a886be33e92aa107d11c8f96dfee4f5` |
| `final-frozen-capture/production.dump` — final; no restaurada nuevamente | 11.451.350 | `4e9c3a2ea4832c783f6ae75862279e0956eddf2f3640c514ce95fe746d144685` |

Medios finales: `media.tar`, 501.760 bytes, SHA-256 `4ed0f12b2696ccb16d3fa51e4c33c431e90e57606d777acff46ee774ea7d46f1`. Fuentes previas: `source-before.tar`, 798.720 bytes, SHA-256 `31d848b99bafb0aa77fc4190b6b5457529bfab2efe0783dcf84b63ed3df23f5d`; selector previo: `rollback.env.release.local`, 44 bytes, SHA-256 `f4e8208e7ef893254b12a40dec3944f7d54a7f308d61fbea1ff8e6b966d2f91a`. Sus copias verificadas están en `.test-data/guided-reports-ads-20261108T175554Z-fdc5da/off-vm-final/` del equipo de operación, no en Git.

`allnutrition:release-e91b4832ea0e` sigue conservada y es compatible con el mismo esquema 9. No restaurar DB ni revertir automáticamente; revisar la combinación compatible y preservar hechos posteriores al respaldo. Env/TLS productivos y vhost Nginx conservaron bytes/permisos; no se cambiaron DNS/firewall ni habilitaron Meta o el acceso asistido. Detalles del humo, primer paquete rechazado y limpieza en [VERIFICACION.md](VERIFICACION.md).

**Antecedente — Caja guiada, 7 de noviembre de 2026 (Bogotá):** web y scheduler usaron `allnutrition:release-e91b4832ea0e`, ID `sha256:e91b4832ea0ed951e6fcdeae285273d577d3319bd7c24017c5f1dbec861e081a`, Linux/amd64, Next `16.4.3`, Node `24.22.2`, UID 1000. Aplicación de `c1cd20f254e657e9aed45e6e7637a8cf226df327`, 358 archivos sellados, SHA-256 `829e42933c30c8d83544fde451e5153cbcef6313d30a3d08a58b28203eface89`. Aceptación nativa nueva `5930bc4e00628af1`: **1263 contratos y 54 E2E** sin fallos/omisiones, con todas las puertas oficiales aprobadas. Promoción exacta sin rebuild a las **17:57:52 UTC / 12:57:52 Bogotá**.

Este corte incorpora Caja guiada, pago explícito y consulta histórica de cierre; los contratos de dependencias/build, SQL y migraciones permanecen idénticos. Conserva **esquema 9**, marcadores 2–9. Tras ensayar recuperación y UI en clon privado, se detuvieron web/scheduler para el respaldo final, se verificó la copia fuera de la VM y se recrearon ambos con la imagen aceptada. No se ejecutó migración ni se reinició/recreó PostgreSQL. Las 56 tablas/esquema se conservaron durante el cambio; después solo variaron trabajos y la sesión propia del humo. Permanecieron conteos/importes financieros, cuatro medios y env/TLS, sin reimportación ni Meta.

Material privado de este corte: `/home/allnutrition/cash-guided-20261107T142332922Z-f50c39/`. Ambas copias tienen catálogo legible, modo `0600` y copia fuera de la VM verificada por SHA-256:

| Copia | Evidencia observada | SHA-256 |
| --- | --- | --- |
| `rehearsal-capture/production.dump` | 11.073.357 bytes; restaurada en clon privado, 56 tablas/esquema conservados; bundle válido con ambos runtimes, TLS/rol limitado comprobados | `6dc71e862bde5f669292f28ee38dd3eae43a33818d6a216a724d2f7ed5c17bc9` |
| `final-frozen-capture/production.dump` | 11.073.314 bytes; snapshot exportado con escritores detenidos y copia externa verificada antes de cambiar la imagen; este dump final no se restauró nuevamente | `7445d905077920e9ad49737fa636bc9c635ed7505dbfcbf04be2806eee9d747f` |

Medios de `final-frozen-capture/media.tar`: 501.760 bytes, SHA-256 `4ed0f12b2696ccb16d3fa51e4c33c431e90e57606d777acff46ee774ea7d46f1`. `source-before.tar` (604.160 bytes, SHA-256 `b2f1678e43a9034a30772efd026abf6cd2cd965a1d5e6f0e90b35410bbb9a76f`) y `rollback.env.release.local` están en la raíz privada y también tienen copia externa verificada. La imagen anterior `allnutrition:release-206306367028` es compatible con el mismo esquema 9 y queda conservada. No restaurar DB ni revertir automáticamente: comprobar primero la combinación compatible y conservar hechos posteriores al respaldo.

**Antecedente inmediato, fletes a las 09:41 UTC del mismo día:** `allnutrition:release-206306367028`, fuente de 356 archivos SHA-256 `7564969f977b983a809c922cd2148df85ecde5ea49a2926de160c1dff9c60f09`, aceptación `f545725cad982c64`. Material privado `/home/allnutrition/freight-editor-20261107T035940256Z-830d84/`; sus dumps de ensayo y final en línea, compatibilidad y hashes permanecen registrados en [VERIFICACION.md](VERIFICACION.md). Aquel corte no migró ni reimportó; su respaldo anterior compatible era `allnutrition:release-f2b3aefc3393`. No confundir estos antecedentes con el runtime v8 `b39d48b56e34`.


**Antecedente del 6 de noviembre, v8→v9:** se ensayaron recuperación real y migración aisladas; en aquel corte se detuvieron web/scheduler antes del respaldo final. La migración amplió únicamente el CHECK de tipos de `alert_rules`, añadió la regla faltante `stock_low` y el marcador 9, preservando filas previas, usuarios, sesiones, settings, contadores y cuatro medios. Antes de importar, con web abierta se conservaron las 56 tablas y tras scheduler solo cambió `job_runs`. Después se aplicaron las 300 operaciones autorizadas del historial, con caja/recaudos y política global intactos. PostgreSQL no se recreó ni reinició; env/TLS, Nginx, DNS, firewall y flags sociales no cambiaron. No se habilitó Meta.

Material privado de aquel corte v8→v9: `/home/allnutrition/import-history-repair-20261106T204153737Z-f6b299/frozen-capture`, con `source-before.tar` y `rollback.env.release.local` en el directorio padre. Dump final de **675.583 bytes**, modo `0600`, snapshot exportado y catálogo legible; SHA-256 `c0b07215435e8763d5b2ec7fcc145f7ec46c985114085997ebcb266877d976a2`. Dump, fuentes anteriores y medios idénticos también se conservaron fuera de la VM en el directorio privado de evidencia. Conservar la imagen anterior `allnutrition:release-b39d48b56e34` como material de recuperación, **no como rollback compatible con esquema 9**. No degradar ni restaurar automáticamente: detener escritores y validar aislados DB, medios y runtime compatibles.

Respaldo posterior a la importación, compatible con esquema 9 y la imagen vigente: `post-import/production.dump` en ese mismo directorio, **10.648.334 bytes**, `0600`, SHA-256 `eded9d88ca1924d73f9a0894da0be1c2f8544ec35f7ffdb7430c1b98be895bc3`. `pg_dump` tomó su snapshot consistente propio; el catálogo es legible y la copia fuera de la VM coincide. La exportación comercial real de los 300 pedidos/guías también superó el validador. Este dump posterior no se restauró de nuevo: no confundirlo con el ensayo de recuperación previo ni con el respaldo v8 anterior al corte.

Respaldo final tras recuperar el evaluador automático de alertas: `post-alert-recovery/production.dump`, **10.698.029 bytes**, `0600`, SHA-256 `c17a4398cbcf358cf789d71e72bfad3bbe2d446db5e7e729f8c7d54848c134e4`, en el mismo directorio privado. Incluye las 300 operaciones y la recuperación auditada del trabajo; snapshot consistente propio de `pg_dump`, catálogo legible y copia fuera de la VM comprobada. La exportación comercial, ahora con 938 alertas reales, también pasó el validador. Este dump no se restauró nuevamente; el anterior `post-import` precede la recuperación del evaluador.

Antecedente v7→v8 del mismo 6 de noviembre: `allnutrition:release-b39d48b56e34`, fuente SHA-256 `485f71bd48cdb57e6b9dd670af21fafd8cfb6fd0150eafeaa1633a9891d340c6`. Respaldo privado `/home/allnutrition/release-all-adjustments-20261106T035933Z-91b7ab6b-r9/frozen-capture`, dump de 463.683 bytes, SHA-256 `6f74f214cc9c15a609f122bb96b097565be665b14c47cc652749ab9b2b03f1cf`; fuentes anteriores en su directorio padre. Ese corte añadió las tablas sociales y actualizó el vhost Nginx; no aplicó libros reales. No seleccionar su runtime v7 anterior sobre esquema 8.

Antecedente del corte v5→v7 con Next `16.4.3`, imagen `allnutrition:release-decc826bb156`: respaldos privados `/home/allnutrition/next1643-9fd26bc4-r4/rehearsal/capture-cutover/{production.dump,media.tar}` y fuentes anteriores `/home/allnutrition/next1643-9fd26bc4/cutover-v4/source-before.tar`. Aquel dump tiene 246.920 bytes, modo `0600` y catálogo comprobado; el ensayo separado restauró un respaldo previo de la misma base y migró con aquella imagen, nunca sobre la base activa. Conservar los backups y las imágenes anteriores como material de recuperación: **no seleccionar una imagen v5 sobre esquema 7 ni restaurar/deshacer producción automáticamente**. La recuperación exige parar escritores y validar una combinación compatible con restauración aislada primero. Evidencia y límites en [VERIFICACION.md](VERIFICACION.md).

**Corte de inventario (migración 4):** respaldar primero y detener web y scheduler de la versión anterior antes de ejecutar la migración con la nueva imagen. Reiniciar ambos con esa misma imagen después; no mezclar escritores anteriores y nuevos. La migración no descuenta despachos históricos ni asigna stock inicial: toma reservas pendientes y deja desconocidos los conteos no aportados. Registrar después el conteo físico real, incluidas las unidades reservadas. PostgreSQL rechaza el arranque de la nueva versión si falta la migración; SQLite la aplica al abrir una conexión nueva. Reiniciar también los servidores de desarrollo ya abiertos. La aceptación local de este cambio no promueve una imagen ni actualiza producción.

**Existencias y alertas (migración 9, después de 8):** requiere aceptación nativa nueva y ensayo de recuperación antes del corte. PostgreSQL amplía únicamente el `CHECK` de tipos de `alert_rules`; SQLite reconstruye esa tabla preservando índices y comprueba claves foráneas. Se añade solo la regla `stock_low` faltante, habilitada con anticipación de una semana, sin reemplazar reglas personalizadas. Los marcadores 2–8 permanecen y se añade el 9; runtime PostgreSQL exige el 9. No se modifican conteos, pedidos, caja, usuarios ni sesiones por migrar.

Respaldar DB/medios/configuración y detener juntos web/scheduler antes de `npm run db:migrate` con la imagen aceptada. Comparar tablas y esquema, admitiendo únicamente el marcador, default y restricción anteriores; repetir la migración para comprobar idempotencia. Arrancar ambos escritores con el mismo ID aprobado, verificar salud, sesión anterior y heartbeat. El runtime v8 anterior queda como material de recuperación, no como rollback compatible con v9. No restaurar ni degradar automáticamente.

Los avisos de existencias usan el trabajo de alertas del scheduler: unidades netas de componentes en los últimos 30 días completos de Bogotá frente a disponibles conocidos. Anticipación configurable en días/semanas/meses de 30 días, independiente del recordatorio. Sin conteo no hay predicción; cero disponible alerta inmediatamente; sin demanda positiva no se inventa agotamiento. No requieren servicios nuevos ni activan Meta, correo o WhatsApp.

Se encontró `scheduler:alerts` fallido desde `2026-11-05T07:07:40.434Z`, código `ALERT_EVALUATION_INVALID`; no se estableció su causa original. Se conservó íntegramente el registro previo, se comprobó el evaluador vigente sobre los hechos reales y se reencoló solo ese trabajo mediante comando auditado sin afectar indicadores. El demonio completó automáticamente la evaluación a las **2026-11-07T03:10:33.085Z**: 938 condiciones evaluadas, cero duplicados y resultado no obsoleto. Los seis conteos desconocidos no generaron avisos `stock_low`; los 938 avisos abiertos corresponden a otras reglas y no son filas rechazadas. No generalizar este reencolado a fallos futuros sin diagnosticar y preservar antes su evidencia.

## Ali: migración y custodia privada

Esta versión de Ali requiere **v13 después de v12, v11 y v10**. Para una base anterior a v13, ensayar recuperación/migración aisladas, respaldar DB/medios/configuración y detener todos los escritores anteriores; ejecutar `npm run db:migrate -- --provision-app-role` mediante `migrate`, sin setup, seed ni reset, y comprobar idempotencia/marcadores 2–13 antes de reabrir los procesos. Una base ya en v13 no requiere otra migración para estas correcciones de UI. OAuth y análisis recuperable están desplegados desde el 13 de noviembre de 2026; Google OAuth sigue requiriendo configurar el cliente privado del servidor.

La v11 añade cuatro tablas privadas: `assistant_settings`, `assistant_threads`, `assistant_turns` y `assistant_proposals`. La v12 añade `assistant_oauth_states` y `assistant_oauth_credentials`, sin modificar las APIKey existentes. La v13 añade `assistant_workspaces` y `assistant_work_chunks`, con propietario/conversación por FK, borrado en cascada y límites independientes de entrada, fragmentos y checkpoint. PostgreSQL exige el marcador 13 al arrancar y el rol runtime mantiene permisos DML, sin DDL. Configuración, conversaciones, avances, estados OAuth y credenciales quedan fuera del respaldo comercial; recuperarlos requiere la copia física privada de la base y su custodia correspondiente.

El análisis no necesita otro scheduler: cada petición autenticada hace un avance acotado y libera su lease de 45 segundos al publicar checkpoint. El presupuesto activo es de 25 segundos/dos peticiones al modelo para el pase rápido y cinco minutos/24 peticiones por ampliación aceptada; la espera entre peticiones no consume ese presupuesto. Tras 30 minutos de inactividad, la siguiente operación autenticada cierra con el último parcial. Cerrar el panel pausa avances nuevos; **Detener** invalida el lease y publica lo comprobado. Cambiar configuración o revocar la sesión sigue invalidando el trabajo, sin revertir operaciones ya confirmadas.

Proveedor, modelo, autenticación y clave se configuran en **Configuración → Ali**. APIKey sigue disponible para OpenAI, proveedores compatibles y Gemini. OAuth solo está integrado para Google/Gemini y se habilita después de autenticar y verificar el acceso real al modelo mediante llamadas de función. `assistant.key` protege tanto las claves API como los tokens y verificadores OAuth en el volumen persistente `INTEGRATION_SECRETS_DIR`: directorio `0700`, archivo binario de 32 bytes `0600`, propiedad del usuario runtime. Respaldarlo por separado y no regenerarlo si existen credenciales cifradas.

Para OAuth, registrar en Google Cloud un cliente **Web**, consentimiento con ámbito `https://www.googleapis.com/auth/cloud-platform` y la URI exacta `${APP_URL}/api/admin/assistant/oauth/callback`; habilitar Generative Language en el proyecto y conceder al usuario los permisos y cuota correspondientes. Configurar `ASSISTANT_GOOGLE_CLIENT_ID` y `ASSISTANT_GOOGLE_CLIENT_SECRET` solo en el servidor. Compose los transmite únicamente a `web`: proporcionarlos mediante el entorno privado o gestor de secretos del operador, sin añadir campos al archivo estricto generado por `deploy-env.mjs`. Cambiar cliente, secreto u origen exige reiniciar la web e invalida el uso de las credenciales OAuth anteriores. Ninguna suscripción de consumo se considera prueba de derechos API.

Los estados son de un solo uso, caducan a los diez minutos y están vinculados a usuario, sesión y versión de configuración; cerrar sesión elimina los pendientes. El callback conserva `SameSite=Strict` usando finalización del mismo origen con CSRF, limpia su URL y no refleja errores privados del proveedor. Configurar el proxy para no registrar consultas de `/api/admin/assistant/oauth/callback`: Next ya excluye esa ruta de su registro de solicitudes de desarrollo, pero eso no cambia los logs de Nginx/Caddy.

Los tokens de acceso y renovación se cifran; una renovación cercana al vencimiento se serializa transaccionalmente para conservar rotaciones entre procesos. Revocar o rechazar permisos elimina la conexión local; la revocación remota se solicita sin condicionar el borrado local a la disponibilidad de Google. Si no se confirma, el panel lo indica. El cierre afecta solo a la conexión de Ali, nunca al acceso administrativo ni a la sesión general de Google. Una APIKey previa no se sustituye por un intento OAuth fallido; una reconexión Google fallida puede cerrar el grant OAuth anterior si Google comparte la autorización revocada.

OpenAI OAuth queda excluido para Ali alojado hasta disponer de aprobación y contrato de integración comercial; el flujo público de suscripción exige callback local y no se adapta con cookies o endpoints privados. Anthropic queda excluido por su prohibición de login Claude en aplicaciones de terceros. Fuentes oficiales y configuración de usuario en [README.md](../README.md#conectar-googlegemini-por-oauth).

Conservar la imagen anterior como material de recuperación, no asumir compatibilidad de rollback sobre el esquema 13. No restaurar ni degradar automáticamente una base que pueda contener hechos posteriores al respaldo.

## Publicidad: habilitación y custodia

Integraciones requiere **v10 después de v9**, incluida en el corte productivo del 12 de noviembre junto con v11 de Ali. Para instalaciones anteriores, detener los escritores y respaldar antes del corte. PostgreSQL rechaza el arranque sin v10; SQLite migra al abrir. La migración invalida OAuth pendiente, sin reescribir hechos comerciales.
**Ampliación local de Publicidad v14 (no desplegada):** `npm run db:migrate` aplica `advertising-intelligence-v14` después de v13. PostgreSQL no inicia sin ese marcador; SQLite migra al abrir. Antes de promover: aceptación nueva en la arquitectura destino, copia física privada cifrada y volúmenes de medios/custodia, escritores detenidos y migración por el rol operador habitual. No reutilizar como aceptación productiva los resultados locales descritos en VERIFICACION.

La ampliación añade tablas privadas de solicitudes de generación, análisis de cuentas y registros importados; no reescribe hechos comerciales ni credenciales. No viajan en el JSON comercial; la biblioteca sí conserva su metadata de procedencia y los originales/derivados siguen en el volumen privado separado. GIF requiere FFmpeg/FFprobe del runtime existente. La generación usa la API Key OpenAI oficial habilitada/verificada de Ali y un modelo de imágenes independiente; requiere acceso del proyecto/organización al modelo, salida HTTPS a OpenAI y consentimiento por solicitud. No hay renovación ni fallback que repita un cargo incierto.

El worker general existente consume generación, preparación de derivados y análisis anual. Conectar Meta por OAuth/token encola lectura sin habilitar publicación. La consulta puede ser larga o parcial según paginación, permisos y cuotas; la pantalla conserva progreso y espera. Las conexiones existentes pueden iniciar una captura desde Publicidad → Resultados. Píxel/dataset/eventos son configuración local de medición y comprobación de acceso: no instalar scripts ni enviar Conversions API, incluso eventos de prueba, sin autorización específica y revisión de privacidad. Comprobar en Events Manager la instalación/recepción y deduplicación; no confundir acceso al ID con atribución.


La aplicación Meta, su secreto, origen público, configuración de login y habilitaciones se guardan en **Negocio → Cuentas conectadas → Opciones de Meta** (`business/social`). Graph permanece en `v26.0`. Los procesos ya iniciados leen opciones persistidas por petición/turno; un cambio no necesita reiniciar web, scheduler ni runner. El origen debe estar autorizado por el despliegue y usar HTTPS (HTTP sólo en loopback de desarrollo). La UI muestra callback y eliminación de datos derivados del origen guardado; éste debe ser accesible por Meta para entregar medios firmados.

En [Facebook Login for Business → Configurations](https://developers.facebook.com/documentation/facebook-login/facebook-login-for-business/#create-a-configuration) selecciona **Token de acceso de usuario (User access token)**, no **System-user access token**, y guarda el ID de esa configuración de la misma app. Registra como URI OAuth la URL exacta que muestra Opciones de Meta. Concede `pages_show_list` para descubrir páginas y `ads_read` o `ads_management` para listar cuentas; el usuario necesita acceso y tareas sobre cada cuenta. Para acreditar escritura, concede `business_management` sobre la empresa y confirma que el usuario administra la página; la página y, en pauta, la cuenta deben tener una relación empresarial verificada y las tareas y permisos del canal. Para Instagram, concede `instagram_basic` y el permiso de publicación o estadísticas correspondiente; para pauta de WhatsApp, vincula el número a la página seleccionada. Cambiar los permisos listados en el código no concede acceso en Meta.

Para una comprobación autorizada, deja desactivada **Habilitar publicación y activación**, pulsa **Conectar con Facebook** (o **Volver a autorizar con Facebook** con el mismo usuario), selecciona los recursos esperados y pulsa **Verificar conexión**. El token manual vigente de la misma app es sólo para lectura: no usa el ID de configuración, no publica y no sustituye la reautorización OAuth de una ficha existente. El acceso asistido por navegador requiere autorización independiente y no es un fallback.

Si aparece `400/100`, no presupongas un campo o permiso: sigue la acción de la **operación** que muestra el panel y comparte sólo etapa, operación, HTTP, código y subcódigo. No compartas token, secreto, código OAuth, estado ni URL de retorno con parámetros. El [contrato de `debug_token`](https://developers.facebook.com/docs/graph-api/reference/v26.0/debug_token/) usa un token de la app para inspeccionar la autorización y el [`Ad Account` v26](https://developers.facebook.com/docs/marketing-api/reference/ad-account/v26.0) documenta `user_tasks`; un `100` genérico no demuestra que ese campo sea inválido.

Para distinguir si el origen autorizado sirve la versión del callback con diagnóstico por operación, usa un GET anónimo al callback **sin query, cookies ni redirecciones**, por ejemplo `curl -q -sS -D - -o /dev/null -- "$PANEL_ORIGIN/api/admin/social/oauth/callback"`. Busca `X-Meta-OAuth-Diagnostic: operation-v1`. No inicia sesión ni autentica a nadie. El encabezado acredita el contrato anunciado por ese documento, no la identidad del binario desplegado ni el resultado de una autorización; si no está, revisa versión y proxy antes de pedir otro intento.

La primera configuración genera cinco claves independientes de 32 bytes: secreto de aplicación, tokens API, firma de medios, sesiones sociales y control del runner. Directorios privados `0700`, archivos `0600`; rutas canónicas sin symlinks. `INTEGRATION_SECRETS_DIR` predetermina `data/integration-secrets`; `SOCIAL_BROWSER_CONTROL_DIR`, `data/social-browser-control`. Web y workers comparten custodia persistente; el runner sólo monta control de lectura y medios de lectura, sin BD ni claves API/sesión. GET no crea claves ni configuración. Si falta una clave con ciphertext existente, restaurar la copia original: nunca generar otra para «repararlo».

Instalaciones anteriores: con escritores detenidos, conservar las cuatro claves originales y ejecutar una sola vez `node scripts/migrate-social-config.mjs --from-legacy-env` con el entorno antiguo y los nuevos volúmenes privados. Sólo admite configuración vacía; verifica credenciales existentes antes de copiarlas sin recifrar tokens. Después retirar las variables `META_*` y las claves/banderas sociales del entorno de ejecución. Son entrada exclusiva de esa conversión, no fallback. El archivo estricto de `deploy:env` sigue reservado a infraestructura.

Cambiar app exige desconectar antes sus conexiones API; no traslada identidades remotas. Cambiar el secreto de la misma app conserva claves y tokens, pero exige revalidación. Cambiar app/secreto/callback invalida OAuth y preparación no enviada. Deshabilitar publicación impide nuevos envíos; permite lectura, pausa y conciliación. No deshace peticiones ya autorizadas ni acredita que un anuncio remoto dejó de gastar. Conservar recibos y reconciliar incertidumbre antes de reenviar.

Runner y consumidor navegador se inician siempre, sin perfil opcional. El runner espera sin clave, informa liveness en `/health` y abre Chromium al primer comando válido; `available` indica readiness real. La vía puede habilitarse después del arranque sin cambiar PID. Cada comando firmado lleva versión y habilitaciones, incluso para sesiones abiertas. No publicar puertos de control, CDP/VNC ni usar `--no-sandbox`, privilegios o evasión de controles del proveedor.

Conservar `social_control` privada, salida a proveedor separada, usuario no root, raíz de sólo lectura, tmpfs y límites de memoria/contextos. El consumidor navegador no necesita salida directa a Meta. Los heartbeats `scheduler:heartbeat` y `scheduler:social-browser:heartbeat` son distintos; una sesión Meta válida no prueba disponibilidad del runner. Para una vuelta manual: `node scripts/business-jobs.mjs --social-browser --once`.

`deploy/social-browser-seccomp.json` conserva el perfil de namespaces de Chromium, `faccessat2` y `clone3` denegado con `ENOSYS`, sin capacidades añadidas. Verificar el sandbox en la arquitectura destino; una aceptación arm64 no certifica amd64. La automatización social requiere permiso de Meta y cuenta autorizada. CAPTCHA, 2FA, checkpoints, expiración y cambios de interfaz requieren intervención, nunca fallback entre API y navegador.

Los respaldos comerciales excluyen credenciales, opciones de integración, emparejamientos, consultas y capturas Heka clásico. Los lotes de importación aceptados sí conservan su procedencia comercial. Restaurar exige un destino vacío; deja las conexiones sociales por reconectar, campañas en `restore_hold` y medios por verificar mediante SHA-256. Una **copia física** debe acompañarse de una copia privada cifrada de ambos volúmenes de claves, fuera del respaldo comercial, repositorio y volumen de medios. Perder esas claves no se resuelve con el JSON comercial.

## API oficial de Heka

El esquema **15** añade la configuración y el historial de operaciones. SQLite actualiza al abrir un store nuevo; para PostgreSQL, ejecutar `npm run db:migrate` con el rol de migración antes de iniciar el código nuevo. No se requieren Electron, scheduler ni variables de credenciales Heka. La salida HTTPS del servidor usa `https://apidev.hekaentrega.co/api/v1` en **Pruebas** y `https://api.hekaentrega.co/api/v1` en **Producción**. No configurar tráfico hacia Heka en una aceptación descartable.

El servidor crea `heka.key` en `INTEGRATION_SECRETS_DIR` al guardar la primera llave Heka. Mantener el directorio privado (`0700`) y el archivo de custodia (`0600`), ambos del usuario de ejecución y sin enlaces simbólicos. No respaldar la llave ni los archivos de custodia en Git, imágenes o el volumen de medios. En recuperación física, restaurar el volumen privado original junto con los datos; no regenerar una clave perdida sobre credenciales cifradas existentes.

La exportación comercial no incluye la configuración ni la llave Heka. Conserva el historial mínimo y los bloqueos para no duplicar envíos; no exporta los datos del destinatario ni el texto de las soluciones. Tras restaurar, volver a configurar la conexión. Una operación en curso puede quedar incierta y nunca se reenvía: verificarla con la llave API original, el archivo de custodia original `heka.key` y evidencia del mismo entorno antes de emitir otra guía.

El diario reside en `heka_api_mutations` y se exporta como `hekaEvidence`: identificadores operativos, estados y huellas HMAC no reversibles; no se exportan los leases ni el cifrado de `heka_api_settings`. Una restauración comercial necesita el `heka.key` binario original (32 bytes) y la misma llave API para verificar un resultado incierto. Desconectar o cambiar la llave no borra los bloqueos del diario.

`heka_api_order_links` conserva como evidencia comercial la guía oficial de producción, su envío y pedido locales, el operador y el estado remoto observado al vincular. La vinculación exige confirmación y una lectura exacta de Heka: si la búsqueda omite la transportadora, se requiere el recibo original de creación de esa misma guía y llave. Conserva el identificador de guía y transportadora; nunca crea un evento de entrega ni asienta cobros, gastos o caja. Las lecturas posteriores permiten consultar el estado remoto por separado. Para avanzar el despacho local, registra explícitamente un evento con evidencia y fecha en el envío vinculado.

Una copia sólo cubre el instante de su captura. Antes de reabrir escrituras tras restaurar una copia anterior al corte, conserva o recupera el diario posterior y contrasta manualmente las guías y novedades en Heka. Restaurar la base local no deshace acciones en el proveedor.

## Complemento Heka y custodia local

Instalar/empaquetar desde `desktop/` mediante los scripts `desktop:install`, `desktop:dev` y `desktop:package` de la raíz. Las dependencias Electron quedan separadas del servidor; su paquete permite únicamente los archivos del bridge. El resultado macOS arm64 local es **sin firma ni notarización**; no distribuirlo como instalador firmado ni atribuir aceptación a Windows/Linux.

El panel debe tener HTTPS válido. Para una CA privada de desarrollo, iniciar exclusivamente ese proceso de Electron con `NODE_EXTRA_CA_CERTS` apuntando al certificado público de la CA; nunca usar `NODE_TLS_REJECT_UNAUTHORIZED=0`, omitir verificación ni aceptar redirecciones del intercambio. El origen se confirma antes de vincular y se cifra junto al bearer. El complemento no abre un servidor local ni comparte cookies de la sesión web.

safeStorage asíncrono protege `userData/bridge-vault/binding.enc` con archivo `0600` y directorio `0700`; no existe fallback a texto plano. Una autorización del almacén del SO es personal. Mientras se abre, la UI muestra espera y bloquea emparejamientos/consultas. Si la custodia no está disponible, recuperar el acceso del SO o desconectar localmente; no copiar claves/ciphertext entre identidades de aplicación. La sesión Heka usa otra partición, solo en memoria y sin preload privilegiado.

Desde Configuración seleccionar la fuente, generar código de un uso, emparejar e iniciar personalmente Heka. La web fija explícitamente cuenta/fuente antes de permitir consultas. Reemparejar invalida al dispositivo anterior conservando la identidad; otra cuenta necesita otra fuente. Revocar invalida bearer, epoch y consultas en curso, incluidos resultados tardíos. Más de 60 segundos sin contacto significa «Electron desconectado», no prueba de contraseña vencida.

Capturas completas: máximo 31 días, 10 MiB, 10.000 filas; caducan a los siete días. El mantenimiento existente las retira sin alterar la retención del lote. Preparar conserva un XLSX inmutable y manifiesto comercial independiente; revisión/aceptación y conciliación bancaria siguen separadas. El cambio inicial de código/v10 actualiza todos los procesos juntos; después cambiar opciones de integración no requiere reiniciarlos. Evidencia y límites reales en [VERIFICACION.md](VERIFICACION.md).

## 1. Prerrequisitos y aceptación de una imagen

Ejecutar desde la raíz del repositorio, con Node 24 (`.nvmrc`), npm, OpenSSL CLI, Docker Engine/Desktop activo y Docker Compose. En este Mac se puede iniciar Docker Desktop con `open -a Docker`; esperar a que `docker info` responda, con un límite de 120 segundos. En Linux instalar previamente Engine/Compose. No continuar sin daemon ni sustituir PostgreSQL por SQLite.

```sh
node --version
openssl version
docker info
docker compose version
npm ci
npx playwright install chromium
# En Linux/CI, usar en su lugar:
# npx playwright install --with-deps chromium
npm run verify:docker
```

El verificador exige Node major 24 y el puerto local 9443 libre. Construye runtime y checks, verifica el contenedor compilado y PostgreSQL real; no arranca `next dev`. Cada ejecución usa `allnutrition-test-ID` y `.test-data/docker/ID/`. Elimina únicamente sus contenedores/volúmenes efímeros al terminar, preservando evidencia. Solo tras aprobar etiqueta el ID comprobado como `allnutrition:release-<12 hex>`; no reconstruir bajo ese tag ni sustituirlo por otra imagen.

La salud de PostgreSQL se comprueba por TCP en `127.0.0.1`, no por el socket Unix. El entrypoint inicia un servidor temporal de inicialización que puede aceptar el socket antes de apagarse y arrancar el servidor definitivo; tomarlo por saludable permitió una migración prematura en el segundo candidato del 5 de noviembre. Esta señal no sustituye la conexión runtime con CA, hostname y rol limitado verificados. En el corte de esta aplicación se conserva el contenedor PostgreSQL ya inicializado: no ejecutar `up db` sólo para cambiar su healthcheck, porque lo recrearía; la señal nueva rige los contenedores nuevos y futuras recreaciones controladas.

El target `checks` incorpora FFmpeg/ffprobe y el Chromium fijado durante su build para los contratos nativos; no descarga herramientas al ejecutar solicitudes ni instala Chromium en la imagen de aplicación. FFmpeg se instala una sola vez en `media-base`, compartida con runtime; `checks-deps` instala Chromium antes de copiar el código. Cambiar fuentes no invalida esas capas. `checks` recibe el mismo `.next` compilado que runtime, sin otra compilación ni copia adicional de `node_modules`. Checks usa un UID no root, `init`, capacidades eliminadas, el perfil seccomp del navegador y 512 MiB de shm. Para ejecutar directamente `npm test` fuera de Docker se requieren también FFmpeg/ffprobe en PATH y el Chromium de Playwright; nunca desactivar el sandbox para hacer pasar las pruebas.

El build de `checks` añade el contexto Compose `heka_contract`, limitado a `desktop/providers`, y copia exclusivamente `heka.mjs` para sus contratos. La exclusión global de `desktop` sigue vigente para web: no copiar Electron, su `node_modules`, perfiles ni instaladores al runtime ni quitar la prueba del adaptador para evitar ese contexto.

Playwright es una dependencia de runtime del cliente/runner social; no es una autorización para instalar Chromium en web. La aceptación comprueba por separado ausencia de herramientas de desarrollo y de directorios de binarios Chromium en la aplicación. El plazo agregado del E2E completo es de tres horas: los escenarios seriales de recuperación esperan el worker real y el subconjunto libro/diálogos ya superó una hora, sin omitir casos ni repetir escrituras.

La construcción nativa de runtime/checks tiene un límite de 90 minutos para una caché fría. El primer candidato integral del 5 de noviembre agotó diez minutos durante dpkg; el tercero también agotó treinta minutos al reinstalar FFmpeg después de copiar las fuentes. Ambos quedaron rechazados antes de las pruebas. Las herramientas se separan ahora del código para conservar su caché; ampliar el plazo inicial no aprueba una imagen: el sucesor debe completar construcción, contratos, auditoría, E2E y recuperación antes del corte.

PostgreSQL mantiene 15 segundos para consultas runtime y 120 segundos para la conexión propietaria de migraciones; el DDL v8 declara también su plazo de 120 segundos cuando se ejercita desde un almacén normal. Un timeout del cliente no cancela por sí solo el trabajo del servidor. Si falla `ROLLBACK`, tanto una transacción como un snapshot descartan la conexión en vez de devolverla al pool. Se conserva el error original, sin reintentar ni afirmar que un commit de resultado incierto no ocurrió; comprobar la evidencia y la idempotencia antes de otra operación.

Los contratos SQLite/PostgreSQL tienen un plazo agregado de seis horas: la ejecución nativa del 11 de noviembre agotó tres horas mientras todavía completaba casos seriales de PostgreSQL, sin alcanzar todos los contratos. Los plazos SQL individuales y la durabilidad permanecen intactos. Agotar el plazo no acredita los casos pendientes ni permite promover el resultado parcial. Usar un constructor Linux/amd64 aislado con Node 24 y las bibliotecas de Chromium, sin cargar la VM productiva. Un Node 24 privado no requiere reemplazar el Node global del host. Transferir después la imagen aceptada, sin reconstruirla, y comprobar el mismo ID en el destino antes del ensayo de recuperación y del corte.

Mantener PostgreSQL real: no omitir casos, desactivar `fsync` ni sustituir la suite por subconjuntos.

`verify:docker` acumula la salida de cada subcomando hasta que finaliza. Si parece detenido, distinguir proceso activo, prueba terminada y espera PostgreSQL antes de ampliar plazos: inspeccionar una vez el proyecto descartable exacto y sus `pg_stat_activity`/`pg_blocking_pids`, y suscribirse a eventos para recibir avance o primer fallo. No volcar entornos, cadenas de conexión ni logs privados sin sanear. `DataFileImmediateSync` sin bloqueadores indica espera de almacenamiento, no una aprobación manual ni un deadlock; el 12 de noviembre se observó ese cuello de botella sobre discos mecánicos del constructor. Mantener la ejecución productiva aislada y comunicar las compuertas realmente pendientes, sin prometer promoción por resultados parciales.

Los watchdogs de pruebas de concurrencia deben medir la sección concurrente, no el `TRUNCATE` previo del fixture. En revocación de Ali, la preparación usa sus límites SQL existentes y un subcaso mantiene los 30 segundos para comprobar bloqueo por propietario y rechazo tras logout. No ampliar el límite runtime ni eliminar aserciones para absorber I/O de preparación.

**Excepción autorizada, 12 de noviembre de 2026:** el usuario aprobó conservar los 1745 contratos nativos ya aprobados sobre el mismo ID `sha256:7732df7a87648f184fb1c15665046ba8ca05a2bcbafdf93295566138fdc2e2fe`, corregir únicamente la sincronización del arnés Heka y ejecutar nuevamente los 70 E2E y todas las guardas pendientes. La continuación `224803632bc768af` aprobó sus 17 compuertas sin rebuild; `acceptance-composed.json` identifica la autorización, evidencia reutilizada, override de prueba y rechazo original inalterado. No equivale a una segunda ejecución completa de contratos ni cambia la política predeterminada de aceptación nueva; runner, ensayo de migración, respaldo final y humo productivo siguen siendo obligatorios.

La limpieza verifica el ID y el label `com.docker.compose.project` de cada contenedor generado, incluidos los `run --rm` que pueden seguir activos al agotarse un comando. Retira sólo ese proyecto, ejecuta `down --volumes` y exige cero contenedores, volúmenes y redes propios en `cleanup.json`. Los fallos de captura/limpieza se registran por separado sin ocultar el fallo original; nunca usar un prune global.

Para el corte comercial v3 ejecutar `npm run verify:docker -- --interactive`. Mantiene la aceptación automatizada y añade el recorrido de importación, caja, sueldo, devolución, snapshot sin paneles, alerta y reinicio de lote. La pausa imprime las rutas/órdenes exactas de su proyecto descartable; no reemplazarlas por configuración de staging o producción. EOF/SIGINT cancela.

`artifacts/result.json` registra ID, plataforma, release, pruebas y exit code. Los reportes Playwright quedan en las rutas indicadas allí. `operational.json`, dumps, env y claves son privados: contienen datos/sesiones o secretos; no adjuntarlos a CI, incidencias ni soporte. El workflow utiliza el mismo verificador; una ejecución local no demuestra que CI remoto haya pasado.

### Aceptación transferible por GitHub Actions

El workflow manual `.github/workflows/native-acceptance.yml` acepta un commit explícito de `main`, ejecuta el `verify:docker` completo sin wrappers en Ubuntu Linux/amd64 con Node 24 y luego construye/verifica el runner aislado sobre la misma fuente e IDs. Solo tras aprobar ambas etapas publica por un día un archivo Docker inmutable de ambas imágenes, manifiesto de hashes y comprobantes JSON allowlisted; no incluye entornos, dumps, capturas, logs ni claves. No despliega ni reemplaza la aceptación del ensayo de recuperación productivo en clon, la copia congelada ni las verificaciones del corte. Transferir sin rebuild y comprobar ambos IDs en destino antes de continuar.

## 2. Configuración privada e idempotencia

```sh
npm run deploy:env -- staging
# Producción: sustituir ambos argumentos por valores reales del titular.
npm run deploy:env -- production --domain DOMINIO_REAL --admin-email CORREO_REAL
# Solo lo invoca el verificador en su entorno descartable:
# npm run deploy:env -- test --id IDENTIFICADOR
```

| Entorno | Archivo privado | TLS / evidencia | Dumps |
| --- | --- | --- | --- |
| Staging | `.env.staging.local` | `data/deploy/staging/{tls,artifacts}` | `backups/staging` |
| Producción | `.env.server.local` | `data/deploy/production/{tls,artifacts}` | `backups/production` |
| Test | `.test-data/docker/ID/env` | `.test-data/docker/ID/{tls,artifacts}` | `.test-data/docker/ID/backups` |

El generador usa rutas absolutas y el UID/GID del usuario administrador del host. Generarlo en el host definitivo; no copiar el env de staging a producción ni mover las carpetas después. Los directorios privados son `0700`, env/claves/certificado de servidor `0600`; la CA pública `ca.crt` es `0644`. Las contraseñas aleatorias de PostgreSQL, rol limitado y administrador se guardan solo en el env. Abrirlo con un editor privado o gestor de secretos, no imprimirlo ni ejecutar `docker compose config` sin `--quiet`.

La CA PostgreSQL RSA-3072 dura 10 años; el certificado del servidor, 365 días, con SAN `DNS:db`. Reejecutar conserva configuración/certificados válidos, sin rotar contraseñas ni claves. Configuración parcial, permisos incoherentes, certificados caducados, hostname/clave incompatibles o cambio de host/rutas producen error sin sobrescribir datos. Avisa si faltan menos de 30 días: planificar renovación controlada antes del vencimiento; el generador no es un renovador automático. No borrar el env para intentar reparar un volumen existente. Tampoco cambia contraseñas de cuentas existentes al repetir setup.

`DB_CA_CERT_FILE` permite leer la CA PEM para PostgreSQL. No combinarlo con `DB_CA_CERT`; archivo ausente/vacío o ambas opciones fallan explícitamente. Nunca desactivar verificación TLS para resolver un error.

## 3. Staging persistente

Origen: **https://localhost:8443**. No se publica a la LAN. Primero aprobar `verify:docker`; elegir su evidencia y confirmar que el tag local sigue apuntando al ID probado. Este ejemplo usa la aceptación registrada; en releases nuevos actualizar `RESULT`:

```sh
RESULT=.test-data/docker/27de6a7636ce20e2/artifacts/result.json
RELEASE=$(node -e 'const r=require("./"+process.argv[1]); if(r.exitCode!==0 || !r.releaseTag) process.exit(1); console.log(r.releaseTag)' "$RESULT")
EXPECTED_IMAGE=$(node -e 'console.log(require("./"+process.argv[1]).imageId)' "$RESULT")
test "$(docker image inspect --format '{{.Id}}' "$RELEASE")" = "$EXPECTED_IMAGE" || exit 1
npm run deploy:env -- staging
```

En un editor privado, cambiar **solo `APP_IMAGE`** de `.env.staging.local` al valor de `RELEASE`. No cambiar contraseñas. Los comandos siguientes, en la misma sesión de shell, fijan siempre proyecto/env/ambos archivos:

```sh
sc() { docker compose -p allnutrition-staging --env-file .env.staging.local -f compose.yaml -f compose.staging.yaml "$@"; }
sc config --quiet
sc up -d --no-build --wait --wait-timeout 120 db
sc run --rm --pull never migrate
sc run --rm --pull never setup
sc up -d --no-build --wait --wait-timeout 120 web proxy scheduler
test "$(docker inspect --format '{{.Image}}' "$(sc ps -q web)")" = "$EXPECTED_IMAGE" || exit 1
test "$(docker inspect --format '{{.Image}}' "$(sc ps -q scheduler)")" = "$EXPECTED_IMAGE" || exit 1
sc ps
```

`migrate` provisiona/verifica `allnutrition_app` y concede DML, sin ownership ni DDL; comprueba también la conexión limitada. `setup` crea el administrador y contenido inicial sin duplicarlos. No importar cuentas E2E ni pedidos del verificador. No ejecutar fixtures, resetters, checks destructivos ni outage sobre este staging. Conservar los servicios funcionando.

### HTTPS verificable y acceso

Caddy utiliza una CA HTTPS local **distinta de la CA PostgreSQL**. Exportar solo su certificado público desde su API interna y comprobar cadena/hostname, sin `curl -k`:

```sh
sc exec -T proxy wget -qO- http://127.0.0.1:2019/pki/ca/local | node --input-type=module -e '
import { writeFileSync } from "node:fs";
let body=""; for await (const chunk of process.stdin) body+=chunk;
const cert=JSON.parse(body).root_certificate;
if (!cert?.includes("BEGIN CERTIFICATE")) throw new Error("CA HTTPS ausente");
writeFileSync("data/deploy/staging/artifacts/https-ca.crt",cert,{mode:0o644});'
curl --fail --silent --show-error --ipv4 --max-time 15 --cacert data/deploy/staging/artifacts/https-ca.crt https://localhost:8443/api/health
curl --silent --show-error --ipv4 --max-time 15 --cacert data/deploy/staging/artifacts/https-ca.crt --output /dev/null --write-out '%{http_code}\n' https://localhost:8443/api/admin/orders
```

Esperar `200` con `{"ok":true}` en salud y `401` en pedidos sin sesión. `--wait-timeout 120` limita readiness de Compose; si falla, revisar `sc ps` y logs de forma privada, no ignorar errores TLS. El navegador puede advertir sobre la CA local: no se instala confianza en el sistema automáticamente. La excepción Playwright solo se admite en localhost y no reemplaza la comprobación con CA explícita anterior.

Credenciales: `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env.staging.local`, nunca en esta guía. Comprobar login al panel, cookie Secure/HttpOnly/SameSite=Strict, preview autenticado del catálogo en escritorio/móvil y logout seguido de pedidos `401`. La portada anónima debe permanecer en preparación hasta la aprobación comercial (`launchApproved`); preview no implica publicación. Guardar capturas sin secretos en `data/deploy/staging/artifacts/`.

## 4. Fronteras de infraestructura

- Si Caddy termina TLS en el servidor, solo ese proxy publica puertos; PostgreSQL 5432 y Next 3000 no se exponen. Para una VM privada detrás del Nginx ya existente, usar `compose.nginx.yaml`: solo publica `web:3000` en la red NAT privada; la base continúa exclusivamente en `backend`. Nunca usar ese override en una VM con interfaz pública.
- `backend` es interna para DB/web/scheduler/herramientas; `frontend` conecta proxy/web (checks también necesita salida para audit). Scheduler no publica puertos; proxy no entra en backend y DB no entra en frontend.
- PostgreSQL persiste en `postgres_data`; las imágenes locales de productos, en `product_images`; Caddy, en `caddy_data`/`caddy_config`. Son volúmenes distintos, aislados por proyecto y sin nombres globales. Reiniciar web conserva los archivos locales. Logs persistentes rotan a 10 MB × 3.
- PostgreSQL recibe únicamente `tls/server/server.crt` y `server.key`; el wrapper copia la clave como `postgres:postgres`, `0600`. La CA privada no se monta. Web recibe solo la CA pública y exige TLS verificado; HBA rechaza todo TCP sin TLS y usa SCRAM para TLS. La confianza del socket Unix queda dentro del contenedor.
- Web ejecuta como `node`, sin credenciales ADMIN ni conexión DDL. La conexión DDL de aplicación queda en migrate; backup usa `postgres` para `pg_dump` y checks recibe una conexión privilegiada solo para la base descartable. Setup recibe las credenciales de alta. `DB_DRIVER=supabase` designa PostgreSQL estándar, sin SDK ni dependencia de Supabase alojado.

## 5. Promoción a un servidor Linux real

Requiere acceso autorizado a Docker/Compose, almacenamiento persistente suficiente, dominio real apuntando al servidor, firewall/NAT con 80/443 accesibles y correo real del administrador. La guía Caddy es genérica; validar DNS, ACME, recursos, firewall, carga, recuperación y flujos funcionales en el destino antes de aceptar cada despliegue.

Transportar el código/configuración correspondiente al release sin `node_modules`, `.env*` privados, datos ni backups. Exportar imagen y evidencia sanitizada, sin secretos:

Al empaquetar desde macOS, desactivar AppleDouble y atributos extendidos (`COPYFILE_DISABLE=1` y tar con `--format=ustar --no-xattrs --no-acls`); excluir también `._*`, `.DS_Store` y `__MACOSX`. No relajar los chequeos para aceptar esos archivos binarios como código. Extraer en un directorio de candidato aislado, comprobar el SHA-256 del paquete y ejecutar allí la aceptación nativa antes de tocar la selección de producción.

```sh
# En el host que aprobó la imagen; RELEASE y RESULT son los del apartado 3.
docker image save --output data/deploy/staging/artifacts/allnutrition-release.tar "$RELEASE"
# Transferir por un canal autorizado el tar y result.json al servidor.
# En el servidor, desde la raíz del proyecto:
docker image load --input /RUTA_FUERA_DEL_REPOSITORIO/allnutrition-release.tar
RESULT=result.json
RELEASE=$(node -e 'const r=require("./"+process.argv[1]); if(r.exitCode!==0 || !r.releaseTag) process.exit(1); console.log(r.releaseTag)' "$RESULT")
EXPECTED_IMAGE=$(node -e 'console.log(require("./"+process.argv[1]).imageId)' "$RESULT")
test "$(docker image inspect --format '{{.Id}}' "$RELEASE")" = "$EXPECTED_IMAGE" || exit 1
docker info --format '{{.OSType}}/{{.Architecture}}'
docker image inspect --format '{{.Os}}/{{.Architecture}}' "$RELEASE"
```

La plataforma debe coincidir con el servidor (Docker puede mostrar `aarch64` para `arm64`, `x86_64` para `amd64`). **Si difiere, ejecutar el mismo verificador nativamente en la arquitectura destino y usar su nuevo release/evidencia**. No promover por emulación ni reconstruir una imagen con el tag ya probado.

En el servidor generar configuración nueva, con Node 24/OpenSSL, valores reales y usuario de operación definitivo:

```sh
npm run deploy:env -- production --domain DOMINIO_REAL --admin-email CORREO_REAL
```

No copiar secretos ni volúmenes del staging. En la VM dejar `.env.server.local` intacto y fijar la imagen probada en un archivo aparte `.env.release.local`, privado y con solo `APP_IMAGE`:

```sh
RESULT=.test-data/docker/RUN_ID/artifacts/result.json
RELEASE=$(node -e 'const r=require("./"+process.argv[1]); if(r.exitCode!==0 || !r.releaseTag) process.exit(1); console.log(r.releaseTag)' "$RESULT")
(umask 077; set -o noclobber; printf 'APP_IMAGE=%s\n' "$RELEASE" > .env.release.local)
```

```sh
pc() { docker compose -p allnutrition-production --env-file .env.server.local --env-file .env.release.local -f compose.yaml -f compose.production.yaml "$@"; }
pc config --quiet
pc up -d --no-build --wait --wait-timeout 120 db
pc run --rm --pull never migrate
pc run --rm --pull never setup
pc up -d --no-build --wait --wait-timeout 120 web proxy scheduler
test "$(docker inspect --format '{{.Image}}' "$(pc ps -q web)")" = "$EXPECTED_IMAGE" || exit 1
```

Producción usa Caddy con HTTPS público automático, **sin `tls internal`**. No iniciar ese proxy con dominios ficticios ni intentar ACME para `production.example.invalid`: el verificador solo emplea ese nombre como fixture de sintaxis de Compose/Caddy, no como publicación. Con el dominio real comprobar salud HTTPS mediante confianza pública normal, login/preview/logout y API anónima `401`, antes de aprobar la vitrina.

### VM privada detrás de un Nginx existente

Cuando el servidor ya sirve otros dominios con Nginx, crear una red NAT/libvirt independiente con DHCP reservado `192.168.201.10` para la VM `allnutrition-prod`; no conectar esta VM a redes de otras cargas. Instalar Ubuntu 24.04, Docker/Compose y Node 24 en la VM; clonar el repositorio e instalar dependencias con `npm ci --legacy-peer-deps`. En una VM Ubuntu limpia instalar también Chromium y bibliotecas del runner E2E con `npx playwright install --with-deps chromium`; después ejecutar `npm run verify:docker -- --interactive` en la arquitectura destino, completar también el recorrido comercial indicado y promover únicamente si deja evidencia aprobada. No instalar Docker ni PostgreSQL directamente en el host compartido.

En este host compartido la política global `FORWARD` es `DROP`. Antes de que el guest necesite salida, instalar la unidad del mismo commit: añade permisos solo desde `virbr-anprod` hacia `enp4s0` y para las respuestas establecidas, después de las cadenas `DOCKER-USER`/`DOCKER-FORWARD`; no cambia la política global ni otras reglas.

```sh
install -m 0755 deploy/kvm/allnutrition-prod-forwarding.sh /usr/local/sbin/allnutrition-prod-forwarding.sh
install -m 0644 deploy/kvm/allnutrition-prod-forwarding.service /etc/systemd/system/allnutrition-prod-forwarding.service
systemctl daemon-reload
systemctl enable --now allnutrition-prod-forwarding.service
```

```sh
npm run deploy:env -- production --domain allnutrition.wintimeapp.co --admin-email CORREO_REAL
```

Generar `.env.server.local` privadamente **dentro de la VM**. Para operar detrás del Nginx del host, fijar la imagen del verificador en `.env.release.local`; no usar `compose.production.yaml` ni iniciar Caddy:

```sh
np() { docker compose -p allnutrition-production --env-file .env.server.local --env-file .env.release.local -f compose.yaml -f compose.nginx.yaml "$@"; }
np config --quiet
np up -d --no-build --wait --wait-timeout 120 db
np run --rm --pull never migrate
np run --rm --pull never setup
np up -d --no-build --wait --wait-timeout 120 web scheduler
```

El enlace `3000:3000` de ese override solo es accesible en la interfaz privada del guest; no publicar PostgreSQL, Docker ni la API directamente en la IP pública. En el host Nginx instalar primero `deploy/nginx/allnutrition-acme.conf` como vhost exclusivo, crear `/var/lib/letsencrypt`, ejecutar `nginx -t` y recargar. Solicitar el certificado con `certbot certonly --webroot -w /var/lib/letsencrypt -d allnutrition.wintimeapp.co --email CORREO_REAL --agree-tos --non-interactive`; luego instalar `deploy/nginx/allnutrition.wintimeapp.co.conf` en su lugar, repetir `nginx -t` y solo si pasa ejecutar `systemctl reload nginx`. El vhost final reenvía únicamente a `192.168.201.10:3000`; no reemplazar el Nginx compartido ni cambiar sus otros archivos.

El vhost HTTPS debe declarar **`client_max_body_size 10m`**: las subidas Excel envían bytes crudos y el endpoint conserva el máximo de 10 MiB. Sin esa directiva Nginx usa 1 MiB y rechaza el libro antes de llegar al importador. El 30 de octubre se corrigió exclusivamente este vhost, con respaldo, `nginx -t` y recarga graceful, sin reiniciar aplicación/base ni cambiar otros dominios. Verificar por HTTP: 10 MiB alcanza la autenticación (401 sin sesión), 10 MiB + 1 byte devuelve 413; la aceptación de contenido sigue a cargo del servidor.

`deploy/kvm/allnutrition-prod-network.xml` define la red e IP reservada; los volúmenes de PostgreSQL, la imagen de Ubuntu, el disco y los env/certificados de aplicación deben residir en almacenamiento persistente del guest/host, nunca en el pool temporal de VMs de CI. Comprobar antes de registrar una red nueva que su nombre, bridge y subred no existen ni se solapan. Antes y después del reload validar al menos un dominio previo del host. Si DNS no apunta a ese host o no se puede expedir el certificado, detenerse sin tocar las otras cargas.

Confiar en la CA pública normal desde clientes; validar `/api/health`, login, cookie segura y API autenticada `200`. La VM no recibe puertos públicos ni reemplaza al host proxy.

#### Actualizaciones por impacto de la VM existente

Node 24, `gh` autenticado en el repositorio y un checkout sellado de `main` son requisitos de la estación del operador. Configurar **en privado** `ALLNUTRITION_BASTION`, `ALLNUTRITION_BASTION_KEY`, `ALLNUTRITION_VM`, `ALLNUTRITION_VM_KEY`: los valores `*_KEY` son rutas a identidades preexistentes (la segunda en el bastión). Preparar las host keys verificadas en ambos saltos. Para migraciones se requieren `ALLNUTRITION_OFFSITE_BACKUPS` (directorio `0700` fuera de la VM) y `ALLNUTRITION_RECOVERY_KEY` (archivo independiente, `0600`, 32 bytes aleatorios; guardar en un lugar distinto de la copia). El directorio privado de caché del constructor se puede seleccionar con `ALLNUTRITION_BUILDER_CACHE`.

```sh
npm run deploy:production -- --status
npm run deploy:production -- --inventory    # Una vez, antes del primer CI por impacto y con autorización
npm run deploy:production -- --dry-run "$SHA"
npm run deploy:production -- "$SHA"         # SHA completo del HEAD remoto de main
```

La aceptación por impacto incluye las suites Playwright de Ali cuando el plan selecciona su dominio o detecta cambios en esas pruebas. Cada suite seleccionada debe pasar en escritorio y móvil para sellar el candidato.

El mismo comando conserva las procedencias por servicio, no recrea PostgreSQL ni el Nginx compartido, y no hace `git pull` en la VM. La VM guarda el recibo y diario de corte en `~/.local/state/allnutrition-deploy/`; solo el manifiesto público llega a GitHub Deployments. Si se interrumpe el corte revisar `--status` y `--recover <id del diario>`. Este último no repite DDL: restaura las imágenes previas si se acredita que no se migró, o retoma hacia adelante únicamente con el esquema objetivo comprobado. Un esquema parcial/incierto deja las escrituras detenidas: conservar copia y diario, no restaurar sobre datos posteriores ni volver a ejecutar el migrador a ciegas.

El PostgreSQL del clon de recuperación usa un volumen temporal dedicado (`tmpfs`, 4 GiB, sin swap), no el disco compartido del constructor. Requiere un kernel Linux con soporte de `tmpfs,noswap` y al menos 8 GiB de memoria disponible al crear el volumen. La base restaurada debe caber en ese volumen; si no cabe, el ensayo falla antes del corte. No se desactiva `fsync`, no cambia el respaldo cifrado y el volumen se elimina al terminar el ensayo. PostgreSQL de producción conserva su almacenamiento persistente.

Si un corte se revierte y el descriptor OCI aprobado ya está instalado, el siguiente intento comprueba en la VM el tag y el ID inmutables (`linux/amd64`) y no vuelve a enviar ni cargar el mismo paquete. La aceptación del artefacto, los latidos y las demás compuertas del corte siguen siendo obligatorios.

Después del primer corte, instalar las dos unidades de `deploy/systemd/` **solo** en el constructor Linux amd64. Instalar el auditor y los módulos operativos/de impacto sellados en `/opt/allnutrition-audit/scripts/`, propiedad de `root`. Preparar `/etc/allnutrition-audit/production.env` (`0600`) con el destino SSH hacia la VM, la ruta preexistente de una identidad privada exclusiva del recolector root en `/etc/allnutrition-audit/`, `ALLNUTRITION_AUDIT_DOCKER_HOST` (socket Unix local, propietario UID 1000, de un daemon rootless dedicado sin permisos sobre credenciales del host) y `ALLNUTRITION_AUDIT_BUILDER` (prefijo exclusivo para sus instancias Buildx). No reutilizar el socket privilegiado del bastión. No instalar el timer en el portátil ni en la VM.

```sh
systemctl daemon-reload
systemctl enable --now allnutrition-audit.timer
systemctl list-timers --all allnutrition-audit.timer
systemctl start --no-block allnutrition-audit.service
```

`--status` distingue pendiente, en curso, aprobada, vencida o fallida y conserva el último conjunto realmente observado. Una auditoría posterior no autoriza otro artefacto ni hace ninguna escritura de prueba contra producción; su reporte separa latidos del scheduler y fallos de trabajos de negocio.

### Registro de despliegue probado (2026-09-30)

- VM independiente `allnutrition-prod`, Ubuntu 24.04 `amd64`, 2 vCPU, 8 GiB RAM, disco qcow2 de 60 GiB; pool dedicado `allnutrition-prod`, `/var/lib/libvirt/images/allnutrition-prod`. Imagen cloud Ubuntu Noble verificada con SHA-256 `6a81c37564db9b1ee84e141922625e1d7c5b389b99bb3c572e0243607d5bb4d2`.
- Red NAT libvirt `allnutrition-prod`, bridge `virbr-anprod`, guest `192.168.201.10`; VM, red y pool configurados para autostart. El guest no tiene dirección/puertos públicos; el único puerto publicado es `web:3000` en la red privada, y PostgreSQL permanece sin puertos publicados.
- Código probado en `3199e460e617b3ebc4e0ec26a652b7e8514de881`; `npm run verify:docker` aprobó y promovió `allnutrition:release-8efed7d1630b`, `amd64`, `sha256:8efed7d1630b8e943cf234217bd355dac8eebe103074e5c9996ea9d16280f44e`. Docker 29.8.1, Compose 5.5.1, Node 24.21.0; los 12 casos Playwright escritorio/móvil y las verificaciones TLS, caída/recuperación y pg_dump/restore terminaron aprobados.
- El DNS ya apuntaba al host; no se modificaron registros. Certificado público Let's Encrypt ECDSA válido hasta 2026-12-29; el timer existente y el hook `reload-nginx.sh` renuevan y recargan Nginx. Único vhost añadido: `/etc/nginx/sites-enabled/allnutrition-wintimeapp.co.conf`. La regla de salida está aislada en `allnutrition-prod-forwarding.service`; no cambió la política global del firewall.
- El backup manual inicial es `backups/production/allnutrition-20260930T041653Z.dump`, formato PostgreSQL custom, 20 291 bytes, modo `0600`, SHA-256 `cee7606ba026a9349fe9b419af86540cbe21ccd168caafedd0405a73ebb37bc2`. Se comprobó con `pg_restore --list`. Reside solo en el disco persistente de esta VM: **aún no hay programación, retención ni copia fuera del host**.
- Setup creó un producto y cuatro catálogos para revisión; el público ve “Estamos preparando nuestro catálogo” hasta que el responsable apruebe la vitrina desde **Contacto y redes**. No se publicó contenido comercial sin aprobación.

### Actualización del panel de usuarios (2026-09-30)

- Código `f15b9db76e8628192fa1dab8f14520e1cfed0d48`, commit `feat: add administrator user management`. `npm run verify:docker` pasó en el guest `amd64`; imagen `allnutrition:release-719f42285a22`, `sha256:719f42285a22a0e0ec405270f9143003cdadf41914338eea869c7cb6474e97d5`.
- Se cambió únicamente `APP_IMAGE`; se conservó `allnutrition:release-8efed7d1630b` para rollback. La migración v2 documentada terminó sin borrar registros.
- `web` y `db` quedaron saludables. Login real, sección **Usuarios** y `GET /api/admin/users` autenticado respondieron correctamente; petición anónima recibió `401`. La lista expuso solo cuentas administradoras, sin contraseña ni hash. No se creó ninguna cuenta real.

### Actualización de Mesa de trabajo y seguridad (2026-10-14)

- Imagen `allnutrition:release-5791e836302c`, `amd64`, ID `sha256:5791e836302c24ce93b3a0885ca45c8c4bfbd2f8d62ccecccd1ba8de7070bf50`. Aprobada con `verify:docker` nativo: 138 pruebas Node sin omisiones, 16 E2E, TLS, persistencia y restore descartable. Fuente exacta: paquete SHA-256 `4ce3890617c6178a1071c17b865afa8ee98036cf1eb0c8955a626787b0fd4243`.
- Next `16.3.8` y `source-map-js 1.2.2`; auditoría dentro de web: 0 vulnerabilidades conocidas. La imagen en ejecución coincide con la aprobada. La vitrina se mantuvo publicada; datos, cuentas e imágenes se conservaron.
- Rollback de aplicación disponible con `allnutrition:release-ef825a06fb21`. Selección anterior: `/home/allnutrition/update-20261014-73cfe2a7fde6/rollback.env.release.local`. Restaurar únicamente esa selección y recrear web mediante `np`; no restaurar ni degradar automáticamente la base.
- Respaldos previos privados: `backups/production/allnutrition-20261014T152049Z.dump` y `allnutrition-images-update-20261014-73cfe2a7fde6.tar.gz`, ambos `0600`, verificados. Evidencia nativa en `/home/allnutrition/update-20261014-73cfe2a7fde6-candidate/.test-data/docker/78944180f50fffb2/artifacts/`.
- Login, editor, preview, WebP, cookie segura y logout fueron ejercitados en el dominio real, sin escrituras comerciales. Nginx compartido, DNS y firewall no se modificaron. Detalle y límites en [VERIFICACION.md](VERIFICACION.md).

### Administración de negocio, inventario y menús (2026-10-18 UTC)

- Código de aplicación `7d88580610d3c7505ca21c81d08b62ab923744d1`, publicado en `origin/trunk` antes del corte. Paquete de fuentes SHA-256 `48f5b43caddec69db365e32cd5944099b8f37b08dbc6e7b8a292da4aba312a66`. Imagen aprobada y ejecutada: `allnutrition:release-f66d59566966`, ID `sha256:f66d59566966cc4052daaa12731ba52c5ba0835641d33d3280ede48023d39bfb`, Linux/amd64, Node 24.22.0 y usuario `node`. La aceptación nativa completa y su primer intento fallido se detallan en [VERIFICACION.md](VERIFICACION.md#promoción-nativa-amd64-y-producción--18-de-octubre-de-2026).
- Primero se restauró un respaldo real en un proyecto privado sin web pública y se ensayó la migración v2→v4 con esa misma imagen. En el corte se detuvo el escritor anterior, se tomó un respaldo final y se migró antes de arrancar juntos `web` y `scheduler`. Ambos ejecutan exactamente el ID aprobado; el scheduler no publica puertos. No se modificaron Nginx compartido, DNS ni firewall.
- Se conservaron los dos usuarios y sus contraseñas, los once registros del catálogo y sus campos comerciales, la configuración/publicación, los pedidos existentes —cero en este corte— y las cuatro imágenes. Los contadores originales permanecieron exactos; se añadió `business_revision`. Las referencias sin conteo físico quedaron con existencias desconocidas, no con cantidades inventadas.
- Respaldo final: `backups/production/cutover-20261018020706627-34bf8435.dump`, 21 238 bytes, `0600`, SHA-256 `bfb4b4d7be63ac5f09b53399756918c97224f110c87d0afd630b2eef52a3e771`, comprobado mediante `pg_restore --list`. Imágenes: `backups/production/allnutrition-images-20261018020706627-34bf8435.tar.gz`, 494 838 bytes, `0600`, SHA-256 `d22b79b8ac747536a3d56bc5f88fa6dcc6fdf77cfdf7b21dc913ed000f80687a`, comprobado mediante `tar -tzf`. Código sobrescrito, configuración de selección anterior y metadatos privados se conservan en `/home/allnutrition/production-20261018020706627-34bf8435/`.
- La imagen anterior `allnutrition:release-5791e836302c` se conserva como antecedente, **no como rollback de aplicación compatible con la base v4**. Volver a v2 requiere una recuperación coordinada de datos e imagen, sin escritores y con una decisión explícita; no basta restaurar el selector ni se degrada automáticamente la base.
- En el dominio real se ejercitaron ingreso, seis áreas administrativas, lanzador por teclado, guía de atajos, menú/ancla móvil, vista previa autenticada con publicación ya habilitada y logout. Salud HTTPS `200`, API autenticada `200`, API tras logout `401`, origen ajeno `403`, cookie Secure/HttpOnly/SameSite=Strict y cuatro imágenes WebP `200`. El heartbeat del scheduler fue reciente. No se crearon pedidos ni movimientos comerciales reales.
- La evidencia nativa está en `/home/allnutrition/production-20261018020706627-34bf8435-candidate/.test-data/docker/388c05ef848ab4ba/artifacts/`. Los respaldos siguen en almacenamiento persistente de la VM, sin programación, retención ni copia fuera del host añadidas por esta actualización.

### Guía de puesta en marcha (2026-10-18 UTC)

- Código de aplicación `76a088160692d7c3236ec425bd97cff74c286c21`, publicado en `origin/trunk` antes del corte. Paquete Git archive SHA-256 `513df6bed3d1bb11df300f7fbaacae3087de7340d842218c6b4c9c16917ebc02`. Aceptación nativa completa con código 0: `/home/allnutrition/onboarding-release-7271b8cb4c-candidate/.test-data/docker/b1735ce827ffd49b/artifacts/`. El intento anterior se rechazó por una carrera del E2E móvil y quedó documentado, no promovido.
- Imagen aprobada y ejecutada por **web y scheduler**: `allnutrition:release-fd6be0fc71de`, ID `sha256:fd6be0fc71dea4021f77dbb00e6e39bfb2ebcbe481a7d64ce2698ec6b3686b9f`, Linux/amd64 y runtime Node 24.22.0. Se promovió esa imagen sin reconstruirla. Migración v4 idempotente, sin setup, seed ni reset; `.env.server.local`, TLS, volúmenes, Nginx, DNS y firewall no se sustituyeron.
- Antes del corte se ensayó la recuperación de un dump real en una base distinta sin web ni worker; usuarios, sesiones, exportación comercial e imágenes restauradas coincidieron. El clon y los archivos de extracción temporales se retiraron. Durante el corte se detuvieron web/scheduler, se tomaron respaldos finales y se compararon exactamente negocio, usuarios, sesiones, contadores, publicación y medios con ambos escritores detenidos, antes y después de la migración.
- Respaldos finales privados en `backups/production/`: `cutover-onboarding-b1735ce827ffd49b.dump` y `allnutrition-images-onboarding-b1735ce827ffd49b.tar.gz`, comprobados con `pg_restore --list` y `tar -tzf`. Tamaños, SHA-256 y distinción entre el restore ensayado y el respaldo final en [VERIFICACION.md](VERIFICACION.md).
- Rollback de aplicación compatible con v4: `allnutrition:release-f66d59566966`, ID `sha256:f66d59566966cc4052daaa12731ba52c5ba0835641d33d3280ede48023d39bfb`. Selector anterior: `/home/allnutrition/onboarding-release-7271b8cb4c/cutover/rollback.env.release.local`. Fuentes sobrescritas: `cutover/source-before.tar.gz` en ese mismo directorio de release. Restaurar únicamente el selector compatible y recrear **web y scheduler** juntos siguiendo §7; no degradar ni restaurar automáticamente la base.
- Dominio real comprobado: guía y opciones avanzadas, seis áreas, sesión anterior conservada, ingreso nuevo/logout, HTTPS público, CSRF/origen, vitrina anónima/preview, menú/ancla móvil y cuatro WebP. No se crearon cuentas comerciales, productos, pedidos ni movimientos reales durante el smoke. La guía sigue requiriendo que el responsable confirme saldo y conteo físico; no se inventaron datos para marcarla completa.
- No se añadió programación, retención ni copia cifrada fuera del host. Evidencia privada del corte y recuperación en `/home/allnutrition/onboarding-release-7271b8cb4c/{cutover,recovery}/`.

### Importación recuperable y diagnóstico repetible (2026-10-18, 19:58 UTC)

- Fuente `1f51ad4269614f2e6135e8ead2263da485dbc3db`, publicada en `origin/trunk`; Git archive SHA-256 `085b2fbb1dbcaf1558b68e46f8b8eb04652e8e3bb8ab957c3a1e356074da3528`. Aceptación nativa interactiva `196c12cbe881b794`, código 0: 510 contratos SQLite/PostgreSQL sin omisiones, 36 E2E, auditoría, recorrido comercial, reinicio 0→25→60, caída/recuperación y dump/restore.
- Imagen aprobada y ejecutada sin rebuild por **web y scheduler**: `allnutrition:release-1bc0af86a251`, ID `sha256:1bc0af86a251cc433bfd9dcf55cc7318e79b3789beb0aa584402b94968ae5acb`, Linux/amd64 y Node 24.22.0. El contenedor PostgreSQL no se recreó.
- Antes de publicar se restauró un dump real en clones separados: 42 tablas, exportación, contraseñas, settings y medios coincidieron con ambos runtimes. Los clones se retiraron. Durante el corte 19:58:15–19:59:14 UTC se detuvieron web/scheduler, se respaldó y se repitió v4 idempotentemente; la comparación congelada fue exacta antes de arrancar los dos escritores nuevos.
- Respaldos privados en `/home/allnutrition/import-release-0c834d19a4/cutover/`: `allnutrition-20261018T195834Z.dump`, `product-images.tar.gz` y `source-before.tar.gz` con las 21 fuentes sustituidas. Catálogos comprobados; tamaños, hashes y distinción entre restore ensayado y dump final en [VERIFICACION.md](VERIFICACION.md).
- `.env.server.local` y las claves se conservaron byte por byte; solo cambió `APP_IMAGE` en `.env.release.local`. Sin setup, seed, reset ni sustitución de volúmenes, TLS, Nginx, DNS o firewall.
- Rollback de aplicación compatible con v4: `allnutrition:release-fd6be0fc71de`, ID `sha256:fd6be0fc71dea4021f77dbb00e6e39bfb2ebcbe481a7d64ce2698ec6b3686b9f`. Selector `cutover/rollback.env.release.local` y fuentes `cutover/source-before.tar.gz` en la raíz privada de esta entrega. Restaurar únicamente esos archivos y recrear web/scheduler juntos según §7; no restaurar ni degradar automáticamente la base.
- Dominio real: salud 200, sesión previa conservada, guía con motivos y opción de importación, lote antiguo retomable tras navegar/recargar, móvil sin overflow, logout propio 401, vitrina y cuatro WebP 200, heartbeat reciente. No se volvió a importar el Excel ni se crearon pedidos o movimientos comerciales reales. Solo variaron `job_runs` y la sesión propia del smoke.
- Evidencia nativa en `/home/allnutrition/import-release-0c834d19a4-candidate-1f51ad4/.test-data/docker/196c12cbe881b794/artifacts/`; recuperación y corte bajo `/home/allnutrition/import-release-0c834d19a4/`. No se añadió retención, programación ni copia cifrada off-host.

## Esquema 5: cancelación de importaciones

El código de esta revisión requiere esquema **5**, publicado el **19 de octubre de 2026** con fuente `cfaee8070f45ec78fe9903af82205cdcf165b780` e imagen nativa `allnutrition:release-73620e997c62`. Los cortes anteriores documentados arriba son antecedentes, no una alternativa de rollback de imagen sobre este esquema.

Para otra promoción o recuperación autorizada:

1. Aceptar la imagen candidata en la arquitectura del servidor y ensayar la migración sobre una recuperación separada. Respaldar y detener juntos **web y scheduler** antes del cambio de esquema.
2. Ejecutar `npm run db:migrate` con la conexión privilegiada del entorno autorizado. PostgreSQL amplía el `CHECK` de estados; SQLite reconstruye la tabla de lotes y comprueba sus claves foráneas antes del commit. La migración es atómica e idempotente y no reescribe hechos, contraseñas ni sesiones. SQLite la aplica también al abrir la base; prever espacio para la reconstrucción y un respaldo válido.
3. Comprobar los marcadores **2, 3, 4 y 5** y arrancar web/scheduler con la misma imagen aprobada. El runtime PostgreSQL exige el marcador 5 y no ejecuta DDL.

No mezclar escritores v4/v5 ni asumir que una imagen anterior interpreta lotes `cancelled`. No hay degradación automática del esquema ni rollback de datos por cancelar un archivo; una recuperación a una versión anterior requiere una decisión y un procedimiento coordinados.

Una cancelación confirmada elimina la entrada `import:<id>` de `job_runs`, revocando el lease bajo el bloqueo de escritura. Su ausencia es esperada: actor, instante y cantidades conservadas/detenidas quedan en `import_batches.data.cancellation` y en `business_audit`. Las revisiones/filas fuente y los hechos confirmados permanecen; el original privado se elimina. Restaurar el respaldo no reconstruye trabajo para ese lote.

### Corte auditado de esquema 5 (2026-10-19, 21:26–21:27 UTC)

- Aceptación interactiva nativa `cbb6674080e6a41a`, código 0; la misma imagen Linux/amd64 se ejecuta en web y scheduler, sin rebuild.
- Recuperación previa en una base TLS separada: marcadores 2/3/4→2/3/4/5, 41 tablas conservadas por contenido completo y tres filas de migración anteriores intactas. El clon, su red y su volumen se retiraron.
- Web y scheduler detenidos juntos durante el respaldo final y la migración. PostgreSQL mantuvo su contenedor; no se modificaron `.env.server.local`, certificados, Nginx, DNS ni volúmenes.
- Respaldos privados en `/home/allnutrition/cancel-release-d6e2bf32be/`: `production-frozen-v4.dump` (42 tablas y bloques de datos validados), `production-frozen-media.tar` y `production-oldchangedsource.tar`. Copias privadas y evidencia en `.test-data/cancel-release-d6e2bf32be/` del equipo de operación; no están en Git.
- Antes de reabrir escritores se comprobó igualdad exacta de las 41 tablas restantes y de los marcadores previos, añadiendo únicamente el 5. Catálogo, cuatro imágenes, sesión anterior, rol limitado/TLS y nuevo heartbeat se comprobaron después del arranque.
- El dominio real mostró el lote histórico conservado y **Descartar archivo** disponible, también a 390 px. Se comprobaron rechazos 401/403/404 sin tocar importaciones reales. Detalle de incidencias, hashes y límites en [VERIFICACION.md](VERIFICACION.md).


## Automatización de negocio v3

`scheduler` ejecuta `node scripts/business-jobs.mjs` con la misma `${APP_IMAGE}`, usuario `node`, conexión limitada y CA de web; solo usa backend y no publica puertos. Debe actualizarse junto con web. No es un cron del navegador ni se ejecuta por GET.

- Loop secuencial: hasta 25 grupos de importación por turno; después devengos/comisiones, alertas vencidas y hasta 10 informes. Con backlog cede 100 ms y continúa; sin backlog espera hasta 60 s. Progreso, revisión aceptada y actor quedan en DB.
- Lease de 120 s, renovación cada 30 s y verificación transaccional del token antes de cada commit. Reiniciar no autoriza al worker anterior a escribir.
- Heartbeat independiente cada 30 s; Inicio/Configuración lo consideran detenido tras 180 s sin avance. Revisar logs privados y la conectividad si deja de avanzar; abrir la web no reanima el proceso.
- Informes cerrados: primera corrida posterior a 06:00 Bogotá, con devengos completos; recupera períodos desde `reportsStartOn`. Históricos anteriores se solicitan expresamente. Datos tardíos producen revisión nueva, nunca reemplazan las cifras guardadas.

Para observar un turno con todos los paneles cerrados, usar la función del entorno autorizado, por ejemplo `sc run --rm --no-deps scheduler npm run business:jobs:once`. Puede devolver `hasMore:true`: no implica que todo el backlog terminó. Detener scheduler **antes** de restauraciones, resets de pruebas o migraciones incompatibles; reiniciarlo después de validar la base. No ejecutar dos instancias sobre dos copias independientes del mismo negocio.

En desarrollo local ejecutar `npm run dev` y `npm run business:jobs` en terminales separadas desde la raíz, con idéntica DB. La alternativa Vercel sirve la web, pero requiere este mismo proceso en un host persistente con acceso autorizado a PostgreSQL; Vercel no ejecuta el daemon.



## 6. Backups y restauración aislada

```sh
# Usar la función del entorno correspondiente definida arriba:
sc run --rm --pull never backup
# En producción:
pc run --rm --pull never backup
```

El servicio usa `pg_dump --format=custom`, conexión TLS `verify-full`, CA explícita y `umask 077`. Los dumps `allnutrition-<UTC>.dump` son `0600` en `backups/staging` o `backups/production`, propiedad del UID/GID del operador. Contienen autenticación, negocio v3 y Excel retenidos: tratarlos como secretos. El JSON comercial v3 omite autenticación/leases, conserva finanzas, relaciones, originales, revisiones, snapshots e idempotencia y reconstruye intenciones pendientes. Ambos excluyen los binarios de `product_images` y `social_media`; las imágenes externas conservan solo su URL.

El scheduler de negocio **no programa backups**. El volumen `product_images` sigue requiriendo copia/restore por separado, junto con política explícita de frecuencia, retención, cifrado fuera del host y responsables. Los dumps manuales no constituyen esa política ni un SLA.

Restaurar exclusivamente en una base distinta y vacía, sin reconectar web ni sustituir la base activa. Este ejemplo de producción crea `allnutrition_restore`; si existe, detenerse y elegir una base de recuperación nueva, no borrarla:

```sh
pc exec -T db createdb -U postgres allnutrition_restore || exit 1
# Sustituir NOMBRE_REAL.dump por un dump existente de backups/production.
pc run --rm --pull never -e PGDATABASE=allnutrition_restore backup pg_restore --exit-on-error --dbname=allnutrition_restore /backups/NOMBRE_REAL.dump || exit 1
# Conexión TLS y comprobación básica con el mismo rol limitado que web:
pc run --rm --pull never --no-deps web node --input-type=module -e '
import { databaseConfig } from "./lib/db/config.mjs";
import { openPostgres } from "./lib/db/postgres.mjs";
const url=new URL(process.env.DATABASE_URL); url.pathname="/allnutrition_restore";
const db=await openPostgres(databaseConfig({...process.env,DATABASE_URL:url.href}));
try {
  const row=await db.get("SELECT current_database() AS database, current_user AS role, ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()");
  if (row.database!=="allnutrition_restore" || row.role!=="allnutrition_app" || !row.ssl) throw new Error("Conexión de restauración incompatible");
  console.log("Conexión limitada TLS de la restauración verificada; validar estructura v3 y negocio por separado");
} finally { await db.close(); }'
```

Esa salud es solo comprobación básica, no aceptación integral. Antes de utilizar una recuperación, comprobar con acceso limitado cuentas, sesiones, productos, totales, numeración, historial y replay/idempotencia contra evidencia privada tomada del origen, en una instancia aislada sin tráfico real. Confirmar también que el runtime no puede crear tablas. No ejecutar seed ni fixtures sobre el dump.

El verificador comprueba el pedido de control **119000**, cuenta, sesión, historial, replay y privilegios, además de comparar la exportación comercial v3 completa antes/después de restart y pg_dump/restore. `tests/docker/operations.mjs` requiere guardas y snapshot privado; `prepare`/reset solo permiten `allnutrition_test` y `assert` también `allnutrition_restore`. **No es un procedimiento de reset ni un validador genérico de producción**. No ejecutar la suite contra staging/producción para probar un backup.

### Piezas sociales privadas: copia y recuperación separadas

`SOCIAL_MEDIA_DIR` predetermina `data/social-media`; Compose lo fija a `/app/data/social-media` en el volumen independiente `social_media`. `SOCIAL_MEDIA_QUOTA_BYTES` predetermina **10 GiB (10737418240 bytes)** e incluye originales, derivados, archivos archivados y reservas concurrentes, sin compartir cuota con productos. Ajustarla al espacio utilizable antes de admitir cargas. El runtime instala FFmpeg/ffprobe y crea el directorio con dueño `node`. Web y scheduler escriben este volumen; runner y consumidor navegador sólo lo leen. Scheduler añade `social_egress` para HTTPS al proveedor y conserva `backend` interna; el consumidor navegador continúa sin salida directa a Meta ni puertos publicados.

El vhost Nginx conserva **10 MiB** para GET/HEAD de preview, Excel y cualquier otra carga. Sólo `PUT /api/admin/social/assets/<UUID>/content` se reescribe internamente para admitir **250 MiB**, streaming sin buffering del request y timeouts de **300 s**, reenviando la URI original al upstream fijo. Antes de instalarlo, comprobar sintaxis y HTTP: PUT válido alcanza autenticación hasta 250 MiB; 250 MiB + 1 byte devuelve 413; GET en esa misma URL y otros métodos/rutas conservan 10 MiB. No ampliar el límite global. Estos comandos de aceptación deben ejecutarse por release; esta sección no afirma haberlos ejecutado.

Los comandos definitivos son:

```sh
# Mismo entorno privado DB/CA y SOCIAL_MEDIA_DIR que la aplicación.
# El destino de backup debe ser NUEVO, fuera del volumen y con padre existente.
node scripts/social-media-backup.mjs backup /RUTA_PRIVADA/copia-social-nueva
node scripts/social-media-backup.mjs restore /RUTA_PRIVADA/copia-social-nueva
node scripts/social-media-backup.mjs verify
node scripts/social-media-backup.mjs reset-after-physical-restore
```

`backup` crea un directorio `0700`, archivos `0600` y `manifest.json` versión 1 con UUID, clave canónica, tamaño y SHA-256 real de cada original/derivado registrado. Copia por streams, sin empaquetar credenciales, temporales ni archivos ajenos a los assets. La ausencia de un archivo registrado hace fallar la copia: un directorio sin manifest final no es un backup aceptado. No reutilizar una carpeta de copia anterior. Proteger también esta copia con cifrado, retención y traslado fuera del host; conservarla junto al identificador/hash del respaldo de BD correspondiente, sin guardar claves de cifrado de sesión en ninguno.

El directorio de copia y todos sus padres deben ser rutas absolutas canónicas sin enlaces simbólicos. Resolver previamente los alias del sistema en el host operador; una ruta como `/tmp` puede ser un enlace en macOS. La separación respecto al volumen se comprueba por identidad canónica, no sólo comparando el texto de sus rutas.

Secuencia de operador:

1. Elegir una ventana sin escrituras. Deshabilitar publicación y navegador en **Configuración → Redes sociales**, verificar su versión guardada y detener web, scheduler, consumidor y runner, incluidas instancias externas: `sc stop web scheduler social-browser-worker social-browser`. No basta cerrar el panel ni que el heartbeat parezca antiguo.
2. Copiar BD y ambos volúmenes privados de claves; copiar medios por separado mientras todo sigue detenido. Contenedor efímero sin loop: `sc run --rm --no-deps --pull never -v "$MEDIA_BACKUP_DIR:/backups" scheduler node scripts/social-media-backup.mjs backup /backups/social-copy`. El padre debe ser privado, existente y accesible al UID 1000; el destino no debe existir. No ejecutar como root para saltar permisos.
3. Ensayar **primero en un destino descartable y aislado**, sin tráfico ni acceso a Meta, con BD/volúmenes nuevos y release compatible. Restaurar la BD con ambas opciones persistidas deshabilitadas, sin arrancar escritores. Una copia física exige `reset-after-physical-restore` contra la **BD restaurada**, nunca el origen activo. El JSON comercial ya aplica holds/epochs.
4. El reset físico elimina sólo jobs sociales (incluidos locks), controles, estados OAuth y credenciales cifradas del navegador. Incrementa epochs, exige reconexión de todas las conexiones, pone `restore_hold` en todas las campañas y marca piezas por verificar, sin tocar pedidos/gastos/caja/inventario, IDs remotos, revisiones, mediciones ni operaciones `sent`/`uncertain`. El actor de sistema y conteos quedan auditados sin invalidar indicadores contables. Mantener el runner apagado: borrar controles locales no cierra por sí solo un proceso remoto antiguo.
5. Ejecutar `restore <directorio>` y luego `verify` contra la BD/volumen **de destino**. Montar la copia con `:ro`; sólo el volumen destino será escribible. Restore comprueba bajo bloqueo las habilitaciones persistidas desactivadas; variables antiguas no lo autorizan. Valida claves, manifest y hashes contra BD, rechaza symlinks/traversal y conflictos antes de copiar. Repetir un comando interrumpido conserva archivos idénticos; nunca borrar el volumen para reintentarlo.
6. La verificación usa SHA-256 streaming de originales/derivados y no encola publicaciones. Un archivo ausente/distinto permanece bloqueado; un original sin derivado necesita procesamiento explícito. Sólo piezas íntegras recuperan `ready`/`archived`; ningún manifest sustituye hashes aprobados. Comprobar previews y holds. Mantener ambas opciones persistidas deshabilitadas durante el primer arranque de recuperación.

Reconectar no levanta `restore_hold`: se requiere reconciliación y reanudación explícita posterior, sin recrear una publicación de envío incierto. **Restaurar la BD/volumen no pausa anuncios ya activos en Meta**. Verificar y, si procede, detener la entrega en Meta con acceso autorizado; nunca presentar el reset local como confirmación de pausa. Mantener la copia de productos separada; estos comandos no la restauran.


## 7. Actualizaciones, rollback y fallos

1. Aprobar el nuevo release con `verify:docker` en la arquitectura destino, transportar/cargarlo y comparar ID/evidencia como arriba. Guardar el tag anterior.
2. Hacer backup de DB/imágenes y coordinar una ventana sin escrituras. Detener web/scheduler cuando el cambio de contrato lo requiera. La migración v3 convierte registros v2 sin inventar costos, vendedor ni movimientos de caja; revisar los pagos históricos marcados pendientes.
3. Cambiar únicamente `APP_IMAGE` al nuevo release. Ejecutar `pc run --rm --pull never migrate` **antes** de `pc up -d --no-build --wait --wait-timeout 120 web proxy scheduler`. Comprobar identidad de ambas imágenes, salud, heartbeat y flujos autenticados.
4. Rollback solo entre aplicaciones demostrablemente compatibles con la base actual, recreando **web y scheduler** juntos. No ejecutar una aplicación v2 sobre negocio v3 ni degradar automáticamente la base. Un cutover/restauración de datos exige decisión y recuperación ensayada aparte.

En staging aplicar la misma secuencia usando `sc`. **Nunca ejecutar `down -v` sobre staging o producción** ni eliminar volúmenes para arreglar una migración. Reinicios conservan datos/sesiones. Si PostgreSQL cae, salud y escrituras fallan con `503`; no hay fallback SQLite, cola offline, réplica ni alta disponibilidad. No comunicar guardados exitosos hasta confirmar recuperación. Proteger evidencia y logs: no publicar cadenas de conexión.

## 8. Alternativas conservadas

### Vercel y PostgreSQL remoto / Supabase

Son una ruta alternativa, no el destino elegido. Usar Node 24, `npm ci` y las variables de servidor de `.env.production.example`, con `APP_URL` HTTPS real. `npm run deploy` y `npm run deploy -- --prod` siguen siendo el CLI de **Vercel**, no comandos para este servidor Docker. Requieren cuenta/proyecto autorizados; no copian automáticamente el env privado.

En Supabase copiar cadenas reales desde Connect: Transaction pooler para runtime cuando corresponda; Direct connection o Session pooler para DDL. No deducir host/usuario/región. Configurar `DB_DRIVER=supabase`, `DATABASE_URL`, `DATABASE_DIRECT_URL` para migraciones y `DB_SSL=verify`; usar `DB_CA_CERT` o `DB_CA_CERT_FILE` si lo requiere la CA, nunca `rejectUnauthorized:false`. En Vercel el archivo CA debe estar disponible realmente en runtime si se usa esa opción.

Migrar con `npm run db:migrate` antes de publicar y usar `npm run setup` solo al inicializar un destino sin contenido. Separar rol administrativo del rol limitado runtime y retirar ADMIN del entorno de aplicación. `--provision-app-role` automatiza el rol del Compose con `DB_APP_PASSWORD`; en servicios gestionados comprobar las capacidades y formato de conexión del proveedor. El esquema `allnutrition` no se expone por Data API; no se utilizan API keys públicas/service-role en el navegador ni Supabase Auth para las cuentas del panel. Separar bases de preview y producción; exigir aceptación antes de publicar y verificar luego salud/login/escrituras/logout en el destino real.

### SQLite local y cambio de motor

SQLite permanece disponible con `DB_DRIVER=sqlite` para desarrollo/instalación local de un único escritor; **el Compose común ya no lo configura ni monta su archivo**. Usar el entorno local documentado en README, `npm ci`, `npm run db:migrate` y `npm run setup`. Una instalación pública alternativa necesitaría su propio HTTPS y persistencia administrada; no reutilizar los comandos Compose antiguos.

Para cambiar de motor: detener escrituras, respaldar, migrar estructura del destino vacío, importar y validar cantidades/totales/historial antes de reabrir. No ejecutar setup/seed primero en el destino de una importación:

```sh
# Con .env privado apuntando al origen:
npm run backup
# Configurar .env para el destino vacío:
npm run db:migrate
npm run db:import -- backups/ARCHIVO_REAL.json
npm run admin:add
```

También se admite `npm run db:import -- --sqlite ./COPIA_DE_LA_BASE.sqlite`: abre el original `READ ONLY`, realiza backup nativo consistente con WAL a un temporal privado y migra únicamente esa copia, que cierra/elimina al terminar. No ejecutar PRAGMA/DDL ni modificar permisos del respaldo original. El destino debe estar comercialmente vacío; admite defaults y usuarios locales. Validación/restore son atómicos y dejan `launchApproved=false`. No aplica el límite de filas Excel al respaldo completo. Imágenes se copian por separado; sesiones solo viajan en copia integral SQLite o pg_dump, no en importación comercial. Conservar el origen sin escrituras paralelas hasta aceptar el cambio.
