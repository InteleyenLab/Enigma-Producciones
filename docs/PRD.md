# PRD — Documento de Requisitos de Producto

## 1. Resumen
Plataforma web pública bilingüe (ES/EN) y sistema interno de cotizaciones para **ENIGMA Producciones** (Cartagena de Indias, Colombia). Conecta la captación de clientes de eventos (bodas, XV años, corporativos) con la generación de propuestas formales en PDF tamaño oficio e interactivas por enlace único.

## 2. Problema
1. **Lentitud operativa**: Armar cotizaciones manualmente en hojas de cálculo o documentos tomaba más de 15–20 minutos y generaba inconsistencias de formato.
2. **Errores de cálculo tributario**: Confusión recurrente entre el IVA discriminado de la propuesta principal (19%) y el IVA incluido en los adicionales sugeridos.
3. **Fuga de prospectos**: El sitio público requería un filtro rápido que capturara datos del evento y abriera WhatsApp con el resumen técnico estructurado.
4. **Fricción de lectura en móviles**: Las descripciones técnicas extensas cortaban el diseño del PDF tradicional o dificultaban la revisión del cliente.

## 3. Objetivo
Reducir el tiempo de creación de una cotización formal a **menos de 3 minutos**, eliminar al **100% los errores de cálculo de IVA** y centralizar el catálogo de equipos, directorio de clientes y propuestas en una única base de datos persistente con un costo de infraestructura de **0 a 20 USD/mes**.

## 4. Usuarios
| Rol | Estado | Descripción y necesidades |
| :--- | :--- | :--- |
| **Visitante / Prospecto** | Activo (v1.0) | Parejas, familias, wedding planners y empresas que exploran el portafolio 2026 y solicitan cotización en `/cotizador`. |
| **Cliente con Propuesta** | Activo (v1.0) | Recibe un enlace secreto (`/cotizacion/[token]`) o un PDF tamaño oficio para revisar ítems, adicionales y condiciones de pago. |
| **Administrador (Gerencia)** | Activo (v1.0) | Crea/edita cotizaciones, administra clientes, gestiona precios de inventario, sincroniza Google Sheets y configura parámetros globales. |
| **Comercial / Vendedor** | Planificado (v1.1) | Cuenta individual con permiso para crear/editar cotizaciones y clientes, sin acceso a borrar historial ni alterar configuración financiera. |

## 5. Funcionalidades y Prioridades (v1.0 vs v1.1)
| ID | Funcionalidad | Prioridad | Estado |
| :--- | :--- | :--- | :--- |
| **F-01** | Web pública bilingüe (ES/EN) con catálogo real de servicios 2026, galería y páginas legales (Ley 1581, términos, aviso legal, cookies) | P0 (Crítica) | En producción |
| **F-02** | Cotizador público por pasos (`/cotizador`) que guarda `Lead` en BD y redirige a WhatsApp con resumen | P0 (Crítica) | En producción |
| **F-03** | Editor interno de cotizaciones (`/interno/panel`) con consecutivo desde `#1586`, cálculo de IVA en propuesta y en adicionales | P0 (Crítica) | En producción |
| **F-04** | Directorio automático de clientes (`CL-0001`+) con autocompletado y normalización de nombres (Title Case) | P0 (Crítica) | En producción |
| **F-05** | Hoja única de cotización tamaño Oficio (216 × 356 mm) en escala de grises: vista web interactiva, impresión nativa y descarga PDF | P0 (Crítica) | En producción |
| **F-06** | Catálogo de inventario sin exposición de stock en descripciones, con sincronización desde Google Sheets público | P1 (Alta) | En producción |
| **F-07** | Gestión de usuarios individuales con roles (`ADMIN` vs `COMERCIAL`) y trazabilidad de autor por cotización | P1 (Alta) | Pendiente (v1.1) |

## 6. Fuera de Alcance (v1.0)
- Pasarela de pagos en línea (los pagos de anticipo del 30% y saldo del 70% se concilian por transferencia bancaria).
- Control de stock descontable por fecha en las descripciones de cotización (el stock físico no debe mostrarse jamás al cliente en la propuesta).
- Envío automático de correos transaccionales por SMTP o API paga de WhatsApp Business.
- Asistentes de IA o chatbots en la web pública.

## 7. Métricas de Éxito
1. **Tiempo de armado de cotización**: `< 3 minutos` desde clic en «Nueva cotización» hasta obtener el enlace/PDF.
2. **Precisión tributaria**: `0 errores` en el cálculo de Subtotal + IVA (19%) de la propuesta y Valor Unitario + IVA (19%) = Total en adicionales.
3. **Captación web**: Incremento medible en leads registrados en la tabla `Lead` provenientes de `/cotizador` y `/contacto`.
4. **Conversión comercial**: Porcentaje de cotizaciones que pasan de estado `enviada` a `aprobada` en el dashboard interno.

## 8. Riesgos y Mitigación
| Riesgo | Impacto | Mitigación implementada |
| :--- | :--- | :--- |
| Bloqueo de cookies `SameSite` en iframes de previsualización | Alto (impide usar el panel interno) | Triple transporte de sesión: cookie `httpOnly` + `localStorage` + parámetro `?s=` en URLs y cabeceras (`docs/SECURITY.md`). |
| Desfase del archivo SQLite entre desarrollo y build standalone | Alto (pérdida visual de cotizaciones) | Resolución unificada hacia `/app/applet/db/custom.db` con enlace simbólico en `/app/db/custom.db` (`docs/DATABASE.md`). |
| Ausencia de Chromium en contenedores ligeros para generar PDF | Medio (falla descarga directa) | Respaldo universal con botón `Imprimir / Guardar PDF` (`window.print()`) estilizado con `@page { size: 216mm 356mm }` (`docs/TRD.md`). |
