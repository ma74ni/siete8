# DESIGN.md — Sitio web Siete8

Sistema de diseño del sitio público y del panel de Siete8. Es la fuente de verdad para Google Stitch, Figma y Claude Code: si una pantalla contradice este archivo, gana este archivo.

Versión 0.1 — 25 de septiembre de 2026.

---

## 1. Brief

- **Qué es:** Siete8, estudio tecnológico de Quito. Hace sitios web, hosting y correo; vende firmas electrónicas y su propio facturador; desarrolla software a medida y proyectos de BI.
- **Para quién:** personas y pymes de Ecuador. Llegan con un problema concreto (necesito una firma hoy, mi correo rebota, quiero vender en línea) y poco tiempo.
- **Trabajo principal del sitio:** que el visitante entienda en segundos qué puede resolver con Siete8 y termine en WhatsApp. Secundario: demostrar con el propio sitio el nivel técnico del estudio.
- **Tono:** cercano, directo, competente. Tuteo ("tu negocio"), como en el material comercial actual.

## 2. Concepto visual: el servidor binario

El logo es el nombre escrito en binario y montado como un servidor:

- **Las tres barras verticales son el 7** en binario: `111`, tres unos (vino → granate → carmín), inclinadas en perspectiva.
- **El bloque apilado es el 8** en binario: `1000`, un módulo sólido (1) sobre tres módulos huecos (0, 0, 0), en degradado carmín → amarillo.
- **Juntos forman un rack de servidor** visto en perspectiva: tecnología, infraestructura y orden.

El sitio traslada esa idea al layout:

- **Unidades de rack:** las secciones son bandas horizontales apiladas, de ancho completo, con límites nítidos, como unidades de un rack. Nada de tarjetas flotando sobre un fondo neutro.
- **Unos y ceros como lenguaje gráfico:** barra sólida = 1, módulo hueco = 0. El motivo nunca se usa para escribir números al azar; cuando aparece, respeta la lectura 111 / 1000 del logo.
- **Barras:** las tres barras son el único elemento decorativo de la marca. Aparecen en el hero, como progreso de lectura en artículos y como separador entre categorías.
- **Degradado con propósito:** el degradado cálido solo aparece dentro del motivo. Nunca como fondo decorativo ni en botones.

La audacia se gasta en un solo lugar: el hero. Todo lo demás es sobrio.

## 3. Color

### 3.1 Paleta de marca

| Token | Hex | Uso |
| --- | --- | --- |
| `ink` | `#292325` | Texto principal, superficie oscura |
| `vino` | `#5B2447` | Barras del motivo, enlaces visitados, acentos de navegación |
| `granate` | `#90213D` | Barras del motivo, estados hover sobre carmín |
| `carmin` | `#BE1D36` | Acción principal (botones, enlaces), foco |
| `grad-1` | `#E84235` | Solo motivo y gráficos |
| `grad-2` | `#EB6E33` | Solo motivo y gráficos |
| `grad-3` | `#F0952C` | Solo motivo y gráficos |
| `grad-4` | `#F5B71B` | Motivo, gráficos, acento sobre fondo oscuro |

### 3.2 Neutros

Derivados de `ink`, con un leve tinte vino para que no se sientan grises genéricos.

| Token | Hex | Uso |
| --- | --- | --- |
| `paper` | `#FFFFFF` | Fondo principal en modo claro |
| `mist` | `#F6F2F4` | Pisos alternos, fondo de tablas y formularios |
| `line` | `#E4DBE0` | Bordes y divisores |
| `muted` | `#7D6F76` | Texto secundario (contraste 4,8:1 sobre blanco) |
| `night` | `#1D1719` | Fondo en modo oscuro |
| `night-2` | `#292325` | Pisos alternos en modo oscuro |

### 3.3 Reglas de contraste

- `ink`, `vino` y `carmin` pasan AA sobre `paper` para texto normal (15,4:1; 11,7:1; 6,1:1).
- Los naranjas y amarillos **nunca** van como texto sobre blanco: `grad-2` sobre blanco da 3,1:1 y no pasa.
- Sobre `night` sí: `grad-4` sobre `ink` da 8,6:1. En modo oscuro el acento de texto es `grad-4` y la acción principal sigue siendo `carmin` con texto blanco.

### 3.4 Degradado

```css
--brand-gradient: linear-gradient(90deg, #BE1D36 0%, #E84235 25%, #EB6E33 50%, #F0952C 75%, #F5B71B 100%);
--bars-gradient: linear-gradient(90deg, #5B2447 0%, #90213D 50%, #BE1D36 100%);
```

Se usa en los módulos apilados del motivo, en la barra de progreso de lectura y en la serie principal de gráficos. En ningún otro lugar.

## 4. Tipografía

Una sola familia en dos anchos, en eco del logotipo ancho de SIETE8: **Archivo** (Google Fonts, variable con eje de ancho `wdth` 62–125).

| Rol | Configuración |
| --- | --- |
| Display (h1, h2) | Archivo, `wdth` 125, peso 700, tracking −0,02em |
| Títulos menores (h3, h4) | Archivo, `wdth` 112, peso 600 |
| Cuerpo | Archivo, `wdth` 100, peso 400, interlineado 1,6 |
| Interfaz (botones, etiquetas, tablas) | Archivo, `wdth` 100, peso 500 |

### Escala (modular 1,25, base 17 px)

| Token | Móvil | Escritorio |
| --- | --- | --- |
| `text-display` | 40 px | 72 px |
| `text-h2` | 30 px | 44 px |
| `text-h3` | 22 px | 28 px |
| `text-h4` | 18 px | 21 px |
| `text-body` | 17 px | 17 px |
| `text-small` | 14 px | 14 px |

### Reglas

- El texto ocupa todo el ancho de su contenedor (máximo 1200 px de la página), también en artículos, proyectos y páginas legales. No se limita el largo de línea.
- Nada de mayúsculas sostenidas en etiquetas ni "eyebrows" sobre los títulos.
- No se resalta una sola palabra del titular con otro color, cursiva o peso. El titular funciona completo.
- Los precios usan cifras tabulares (`font-variant-numeric: tabular-nums`) para que se alineen en tablas.

## 5. Layout

- **Retícula:** 4 columnas en móvil, 12 en escritorio; márgenes de 20 px en móvil y 48 px en escritorio; ancho máximo del contenido 1200 px.
- **Alineación:** todo alineado a la izquierda, incluidos los titulares de sección. Centrado solo en estados vacíos.
- **Unidades:** cada sección ocupa el ancho completo; alternan `paper` y `mist`. Separación vertical entre pisos: 64 px en móvil, 120 px en escritorio.
- **Espaciado:** escala de 4 px (`4, 8, 12, 16, 24, 32, 48, 64, 96, 120`).
- **Móvil primero:** cada pantalla se diseña a 360 px y luego se expande.

### 5.1 Portada (móvil)

```
┌────────────────────────────┐
│ [logo]              [menú] │
├────────────────────────────┤
│ ▐▐▐ ┌──────────┐           │  ← hero: las barras se abren y
│ ▐▐▐ │ Presencia │           │    revelan tres módulos apilados,
│ ▐▐▐ ├──────────┤           │    uno por categoría de servicio
│ ▐▐▐ │ Trámites  │           │
│ ▐▐▐ ├──────────┤           │
│ ▐▐▐ │ Desarrollo│           │
│     └──────────┘           │
│ Tu web, tu correo, tu firma│
│ y tus facturas, resueltos  │
│ por un mismo equipo.       │
│ [Escríbenos por WhatsApp]  │
│ Ver servicios              │
├──────── piso mist ─────────┤
│ Firma electrónica en 10 min│  ← servicio destacado del momento
│ desde $8,04                │
├──────── piso paper ────────┤
│ Proyectos (3 destacados)   │
├──────── piso mist ─────────┤
│ Cómo trabajamos 1 → 2 → 3  │  ← única sección numerada: es un proceso
├──────── piso paper ────────┤
│ Del blog (2 artículos)     │
├──────── piso ink ──────────┤
│ Contacto + pie             │
└────────────────────────────┘
```

### 5.2 Página de servicio (móvil)

```
┌────────────────────────────┐
│ Firma electrónica          │
│ Qué es, en una frase.      │
│ [Solicitar por WhatsApp]   │  ← el CTA aparece antes del primer scroll
├──────── piso mist ─────────┤
│ Natural | Jurídica  (tabs) │
│ 1 año ........... $20,69   │  ← tabla de planes, precio final
│ 2 años .......... $31,04   │
├──────── piso paper ────────┤
│ Qué necesitas (requisitos) │
├──────── piso mist ─────────┤
│ Preguntas frecuentes       │
├──────── piso paper ────────┤
│ También te puede servir:   │
│ Facturación electrónica    │
└────────────────────────────┘
```

## 6. Motivo de barras

- **Geometría:** tres barras verticales (111) con inclinación en perspectiva, como en el logo, y un bloque de un módulo sólido sobre tres módulos huecos (1000).
- **Hero:** secuencia de carga única, 900 ms en total. Las barras se encienden de izquierda a derecha y los módulos del rack aparecen de arriba hacia abajo: primero el sólido, luego los tres huecos, cada uno con su categoría dentro, como servidores que arrancan. Con `prefers-reduced-motion`, aparece en su estado final sin animación.
- **Progreso de lectura:** en artículos, una barra de 3 px en el borde superior con `--brand-gradient`.
- **Separador de categorías:** tres barras de 4 × 24 px en `--bars-gradient`, junto al título de cada categoría del catálogo.
- **Prohibido:** usar el motivo como patrón de fondo repetido, deformarlo o cambiar el orden de sus colores.

- **Hero de la página de un servicio:** el mismo motivo de la portada, **sin animación** (la única animación automática sigue siendo la de la portada), con la categoría del servicio subrayada en `carmin`. Solo en escritorio; en el celular el hero muestra el texto, los botones y los datos clave.

## 7. Componentes

| Componente | Especificación |
| --- | --- |
| Botón principal | Fondo `carmin`, texto blanco, peso 500, radio 4 px, alto 48 px. Hover: `granate`. Texto = la acción ("Escríbenos por WhatsApp", "Ver planes"); sin flechas añadidas |
| Botón secundario | Borde 1,5 px `ink`, fondo transparente. Hover: fondo `mist` |
| Enlace | `carmin`, subrayado de 1 px con 3 px de separación. Desde el clic hasta que llega la página de destino, el subrayado pasa a 2 px (`PendingLabel`), también en los enlaces del menú y los botones; sin animación |
| Botón flotante de WhatsApp | Círculo de 56 px, fondo `ink` (no el verde de WhatsApp), ícono blanco; esquina inferior derecha, respeta el área segura |
| Tabla de planes | Filas con divisor `line`, precio alineado a la derecha en cifras tabulares, fila recomendada con borde izquierdo de 3 px `carmin` |
| Grilla de planes | En la página de cada servicio. Tarjetas con borde `line` y radio 4 px: nombre, precio en cifras tabulares con "por año" debajo cuando todos los planes del servicio son anuales, y botón "Solicitar". Una columna en pantallas angostas y tantas columnas de 12 rem como quepan en las anchas. La tarjeta recomendada lleva borde izquierdo de 3 px `carmin` |
| Tarjeta de proyecto | Captura en proporción 16:10 sin sombra, título, tipo de proyecto y estado. La etiqueta de estado va en texto, no en píldora de color |
| Formularios | Campo alto 48 px, borde `field-border`, foco con anillo de 2 px `carmin` y separación de 2 px. Detalle en §7.1 |
| Radios | 4 px en controles, 0 en imágenes y pisos. Sin radios grandes |
| Sombras | Ninguna en el sitio público; la jerarquía se hace con color de piso y bordes. En el panel, solo en menús desplegables y diálogos |

### 7.1 Componentes de formulario

El sitio y el panel usan los mismos controles, en `src/components/form/controls.tsx`. Es el único lugar con el estilo de un control: ninguna página ni componente escribe el suyo.

| Pieza | Uso |
| --- | --- |
| `Input`, `Textarea`, `Select` | Control nativo con el estilo común: alto 48 px (el área de texto, 128 px; con `compact`, 48 px, como el campo del chat), borde `field-border`, fondo `bg`, texto `fg`. Con error (`aria-invalid`), borde `accent`; deshabilitado, al 60 % de opacidad. `numeric` usa cifras tabulares, para precios y cantidades |
| `Checkbox`, `Radio` | Casilla y opción de 20 px en el color `action`, siempre dentro de una etiqueta de al menos 44 px de alto |
| `Label`, `Hint`, `FieldError` | Etiqueta en peso 500; ayuda en `text-small`; error en `text-small`, peso 500 y color `accent`. La ayuda y el error se enlazan al control con `aria-describedby` |
| `FormField`, `SelectField`, `CheckboxField` | El campo completo (etiqueta, control, ayuda y error) para el caso común. Se usan antes que los átomos sueltos |
| `ActionForm` | Formulario del panel con su botón y su mensaje. Si la acción responde con un error, los campos conservan lo escrito |

**Campos en la misma fila:** las cajas empiezan a la misma altura. La fila se alinea por arriba (`items-start`, o la grilla sin `items-end`), porque una ayuda o un error bajo un solo campo lo sube si se alinea por abajo; y ninguna etiqueta pasa a dos líneas: si no cabe, menos columnas. `e2e/alineacion.spec.ts` lo mide en todas las pantallas del panel.

La muestra de cada pieza, en todos sus estados, está en `/dev/ui`.

## 8. Movimiento

- Un solo momento orquestado: el hero de la portada.
- Movimiento como respuesta a la acción: abrir el menú, expandir una pregunta frecuente, cambiar de pestaña de planes. Duración 150–200 ms, `ease-out`.
- Sin entradas animadas por sección al hacer scroll.
- Todo respeta `prefers-reduced-motion`.

## 9. Imágenes

- **Portafolio:** capturas reales de escritorio y móvil, sobre fondo `mist`, sin mockups de dispositivos 3D.
- **Blog:** imagen de portada 1200 × 630 (sirve también como imagen de Open Graph).
- **Fotografía:** si se usa, gente real trabajando en negocios de Quito. Nada de fotos de stock con apretones de manos o pantallas con código genérico.
- **Íconos:** un solo set de línea con trazo de 1,5 px (propuesta: Lucide). Se reemplazan los íconos ilustrados del material comercial anterior.

## 10. Escritura en la interfaz

- Frases cortas, voz activa, tuteo.
- Nombrar las cosas como las nombra el cliente: "firma electrónica", no "certificado digital de firma".
- Precios siempre como precio final. Mientras el interruptor "Cobro IVA" esté apagado (Siete8 es RIMPE y no lo cobra) nunca se menciona el IVA; encendido, cada nota agrega "incluye IVA" (`priceNotes` de `@/lib/plans`). Si todos los planes del servicio son anuales, va "por año" bajo cada precio de la grilla, porque cada tarjeta se lee por separado. La tabla de la portada (firma) no lleva nota.
- Los botones dicen qué pasa al tocarlos. Si el botón dice "Enviar solicitud", la confirmación dice "Solicitud enviada".
- Errores: qué pasó y cómo arreglarlo, sin disculpas genéricas. Ejemplo: "Falta tu número de celular. Lo necesitamos para enviarte el código de activación."

## 11. Modo oscuro

- Fondo `night`, pisos alternos `night-2`, texto `#F6F2F4`, texto secundario `#B3A6AD`.
- Acento de texto `grad-4`; botón principal sigue en `carmin`.
- El motivo de barras mantiene sus colores.

## 12. Panel de administración

- Construido con los componentes propios del sitio y de §7.1, con los tokens de este archivo. No usa shadcn/ui.
- Densidad media, tipografía Archivo `wdth` 100 en todo el panel, sin el ancho expandido.
- Sin motivo de barras, salvo el logo en la barra lateral.
- La barra lateral marca la sección actual con fondo `surface` y un borde izquierdo `accent` de 4 px (`aria-current="page"`); el contorno de foco (`focus`) se mantiene aparte.
- Navegación (`PanelNav`, E14-03): los grupos de §12.2 (regla 7), definidos en `ADMIN_NAV` (`@/lib/admin-nav`). Cada grupo, salvo Hoy, va bajo una línea `border` con su título en `text-small` `fg-muted`. En el celular todo queda dentro de "Menú" (`Disclosure` `inline`), que se cierra al ir a otra página. La portada del panel es Hoy; el catálogo vive en `/admin/servicios`.

### 12.1 Componentes del panel

En `src/components/admin/`. Las pantallas del panel se arman con estas piezas y con las de §7.1; no escriben su propio encabezado, tabla ni desplegable.

| Pieza | Uso |
| --- | --- |
| `PageHeader` | El inicio de cada página: enlace para volver (opcional), el título como único `h1`, la introducción en un párrafo de 68 caracteres como máximo (puede llevar enlaces) y las acciones principales ("Nuevo cliente"). Las acciones van siempre debajo del título, en cualquier ancho |
| `DataTable` | Listados en tabla, definidos por columnas. La columna que identifica la fila (el cliente; en Compras, el concepto, que abre la compra) es su encabezado de fila. Las columnas `numeric` usan cifras tabulares; las `emphasis`, peso 500; las de botones van con relleno `compact` y su título solo para lectores de pantalla. En pantallas angostas se desplaza de lado (ancho mínimo de 44 rem por defecto) y la zona que se desplaza recibe el foco del teclado y lleva un nombre. Sin filas muestra el estado vacío. Una fila de detalle opcional, del ancho visible, para acciones que necesitan espacio, como Renovar |
| `Disclosure` | Contenido que se abre al pedirlo, con `<details>` nativo y una flecha que gira al abrir. `panel`: caja con borde `line` y título, para formularios de la página ("Agregar servicio"); su contenido va con 24 px entre bloques. `action`: el resumen es un botón secundario, para acciones en una fila ("Renovar"). `inline`: solo el título en peso 500, para un extra dentro de otro bloque ("Registrar abono") |
| `EmptyState` | Lo que dice una lista vacía ("Todavía no hay clientes."), con una acción opcional |
| `StatusText` | Un estado en texto, nunca en una píldora de color. Tono `alert` (peso 500, `accent`) para lo que requiere atención: "Venció el …", "Debe $…" |
| `FormPage` | Plantilla del patrón Formulario (§12.2): volver, título, introducción, un formulario y, aparte al final, la zona para borrar, en una columna de 48 rem como máximo. El `ActionForm` de la página lleva `cancelHref` ("Cancelar"). Las acciones que dan de baja o borran ("Cancelar servicio", "Borrar plan") van solo en la zona de abajo, con `DeleteButton` y su confirmación, nunca junto a "Cancelar" |
| `Notice` | El aviso al volver de un formulario ("Servicio agregado."), siempre lo primero de la página, antes de `PageHeader`; se anuncia a los lectores de pantalla después de cargar. Recibe el valor de `?aviso=` tal cual y solo muestra claves de `@/lib/notices`, nunca texto libre; después de mostrarse se quita de la dirección. La acción termina con `redirectWithNotice(ruta, clave)` |
| `KeyFigures` | Lo primero de una Ficha, en lectura y bajo una línea (las secciones que siguen traen la suya): su estado y lo que requiere atención ("Debe", "Próximo vencimiento", "Servicios activos"). `large` para una cifra (`text-h3`); una frase va en `text-h4`. Dos o tres por fila desde 640 px |
| `SubList` | Plantilla del patrón Sublista: `DataTable` compacta con "Editar" por fila (con el nombre de la fila para lectores de pantalla) y "Agregar …" debajo |
| `SectionTabs` | Pestañas que son rutas, para las partes de una ficha larga; la página dice cuál es la actual (`aria-current`) |
| `Pagination` | "Anteriores", "Página n de m" y "Siguientes" bajo una lista; `DataTable` la incluye con `pagination`. La página va en `?pagina=` (`pageNumber`, solo dígitos), se acota con `clampPage` y las filas se piden al servidor con `pageRange` (`@/lib/pagination`, 25 por página) |

`DataTable` también acepta `width` por columna: con una sola, la tabla pasa a ancho fijo y las tablas seguidas (por categoría) quedan alineadas. Las direcciones del panel salen de `adminPaths` (`@/lib/admin-paths`), no se escriben a mano.

La muestra de cada pieza está en `/dev/ui`.

### 12.2 Patrones de pantalla (E14)

Cada pantalla del panel es una de estas cuatro. Una pantalla, una tarea: si una página necesita dos patrones, se divide.

| Patrón | Para qué | Cómo es |
| --- | --- | --- |
| **Lista** | Clientes, leads, compras, artículos, proyectos | `PageHeader` con "Nuevo…" como acción; búsqueda y filtros en la dirección (`?q=`); `DataTable` paginada en el servidor (25 filas). La columna que identifica la fila enlaza a su ficha. Sin formularios en las filas, salvo una acción rápida de un solo botón ("Pagado hoy") |
| **Ficha** | Un cliente, un servicio del catálogo, una compra, un lead | Resumen **en lectura**: estado, cifras clave y la próxima acción ("Vence el …", "Debe $…"). Las acciones son botones o enlaces a su página. Si la ficha tiene varias partes largas, van en **pestañas que son rutas** (cada una con su dirección y solo sus datos). Ningún formulario abierto |
| **Sublista** | Lo que pertenece a una ficha: servicios de un cliente, planes, pasos, preguntas, pagos, licencias | Tabla o lista compacta dentro de la ficha, con "Editar" por fila y "Agregar …" al final. Nunca un formulario por fila |
| **Formulario** | Crear o editar una sola cosa | Página propia, corta, con "Volver" arriba, **un** botón principal y "Cancelar". Al guardar vuelve a la ficha con un aviso ("Servicio agregado."); si hay error, se queda con lo escrito. "Borrar" va al final, separado, con su confirmación |

Reglas que se verifican en cada pantalla (agente `ux-reviewer`):

1. Una página tiene como máximo un formulario abierto. Las acciones rápidas de un solo botón no cuentan.
2. Después de guardar, la persona vuelve a donde estaba y ve un aviso; nunca queda un formulario vacío y abierto.
3. Lo primero que se ve de una ficha es su estado y lo que requiere atención, no un formulario.
4. Una lista que crece con el uso tiene paginación y búsqueda.
5. A 360 px no hay desplazamiento lateral de la página (solo dentro de una tabla) y ningún botón queda fuera de la pantalla.
6. Los textos salen de COPY §13; las acciones dicen qué hacen ("Agregar servicio", no "Enviar").
7. Navegación agrupada; la portada del panel es **Hoy**: lo que vence en 7 días, lo que se debe, los leads sin contactar y las proformas sin respuesta. Los grupos: **Ventas** (Leads, Clientes, Por cobrar, Por vencer), **Catálogo** (Servicios, Proyectos, Blog, Enlaces), **Finanzas** (Compras, Ganancias) y **Sitio** (Asistente, Configuración).

### 12.3 Revisión del panel (E14-01)

Medido el 1 de noviembre de 2026 con `pnpm e2e:medir` sobre los datos de volumen (`pnpm db:seed:volumen`: 40 clientes, unos 140 servicios, 30 leads, 20 compras). "Formularios" cuenta los visibles al abrir la página, incluidas las acciones de un solo botón ("Pagado hoy"), que la regla 1 de §12.2 permite; los desplegables cerrados no suman.

| Pantalla | Alto a 1440 / 360 px | Formularios / campos | Problemas | Patrón objetivo | Prioridad |
| --- | --- | --- | --- | --- | --- |
| Servicio del catálogo (Firma electrónica, 12 planes) | 20 250 / 27 144 | 29 / 188 | Un formulario completo por plan, más requisitos, pasos, preguntas, textos y SEO en una página; no se pueden crear servicios | Ficha con pestañas (Planes, Requisitos, Pasos y preguntas, Página y SEO) + Sublista de planes + Formulario por plan | Alta (E14-05) |
| Por vencer | 10 233 / 12 351 | 67 / 402 | Un formulario de Renovar por fila; desborde lateral a 360 | Lista con acción "Renovar" que abre el formulario del servicio | Alta (E14-08) |
| Por cobrar | 7 662 / 9 389 | 86 / 1 | Un formulario por fila ("Pagado hoy" y abonos); desborde lateral a 360 | Lista con acción rápida de un botón; el abono, en la ficha | Alta (E14-08) |
| Ficha del cliente (5 servicios) | 2 090 / 2 979 | 20 / 108 | Editor por servicio, "Agregar servicio" y datos del cliente abiertos en la misma página; tras agregar, el formulario queda abierto y vacío; no hay resumen de saldo ni vencimientos | Ficha resumen + Sublista de servicios + Formularios propios (servicio nuevo, servicio del cliente, editar datos) | Alta (E14-04) |
| Clientes | 6 142 / 9 287 | 1 / 2 | 61 filas sin paginación | Lista paginada | Alta (E14-04) |
| Ganancias | 6 274 / 7 184 | 1 / 2 | Cuatro tablas largas seguidas | Lista con pestañas que son rutas (una por vista) | Media (E14-10) |
| Enlaces | 3 936 / 6 336 | 7 / 42 | Un formulario por botón | Sublista + Formulario por botón | Media (E14-10) |
| Proyecto | 3 891 / 5 360 | 4 / 36 | Datos, portada, galería y servicios en una página | Ficha con pestañas (Contenido, Imágenes, Publicación) | Media (E14-09) |
| Leads | 3 467 / 4 136 | 1 / 3 | 36 filas sin paginación (el servidor corta en 200 sin avisar) | Lista paginada | Media (E14-06) |
| Artículo | 2 774 / 3 661 | 2 / 11 | Artículo y portada en una página | Ficha con pestañas (Contenido, Imágenes, Publicación) | Media (E14-09) |
| Compras | 2 667 / 3 104 | 0 / 0 | Sin paginación | Lista paginada | Media (E14-07) |
| Compra | 2 304 / 3 449 | 3 / 35 | Datos, pagos y licencias en una página; desborde lateral a 360 | Ficha + Sublistas de pagos y licencias | Media (E14-07) |
| Lead con proforma | 1 656 / 2 414 | 2 / 8 | Seguimiento y proforma nueva en la misma página | Ficha + Formulario de proforma | Media (E14-06) |
| Configuración | 1 795 / 3 251 | 1 / 21 | Un formulario largo; aceptable | Formulario por sección | Baja (E14-10) |
| Inicio (servicios) | 1 649 / 2 230 | 0 / 0 | La portada del panel es el catálogo, no lo pendiente | Hoy (el catálogo pasa a Catálogo → Servicios) | Alta (E14-03) |
| Cliente nuevo, Lead nuevo, Compra nueva, Proyecto nuevo, Artículo nuevo, Importar | 900–3 436 | 1 | Ya son Formulario; falta "Cancelar" y el aviso al volver | Formulario | Baja (con su sección) |
| Asistente, Conversación, Blog, Proyectos | 800–2 081 | 0–1 | Sin problemas de escala | Lista / Ficha | Baja (E14-10) |

Hallazgos comunes:

- **Desborde lateral a 360 px** en Por vencer, Por cobrar y Compra, las tres con columnas de acción dentro de `DataTable`: los textos solo para lectores de pantalla (posición absoluta) de esas columnas escapaban del recorte de la zona desplazable, que no tenía `position: relative`. Corregido en E14-02; `pnpm e2e:medir` ya no marca desborde en ninguna pantalla.
- **Barra lateral**: 13 enlaces sin grupos; en el celular se apilan arriba de cada página.
- **Sin paginación** en ninguna lista.
- **Sin "Cancelar"** en ningún formulario y sin aviso después de redirigir.

## 13. Tokens para Tailwind (CSS variables)

```css
:root {
  --ink: #292325;
  --vino: #5B2447;
  --granate: #90213D;
  --carmin: #BE1D36;
  --grad-1: #E84235;
  --grad-2: #EB6E33;
  --grad-3: #F0952C;
  --grad-4: #F5B71B;
  --paper: #FFFFFF;
  --mist: #F6F2F4;
  --line: #E4DBE0;
  --muted: #7D6F76;
  --night: #1D1719;
  --night-2: #292325;
  --radius-control: 4px;
  --font-sans: "Archivo", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
```

## 14. Instrucciones para Google Stitch

- Adjunta este archivo como DESIGN.md del proyecto antes de generar cualquier pantalla.
- Genera primero en móvil (360 px) y después la versión de escritorio de la misma pantalla.
- Usa contenido real: servicios, precios y requisitos del SRS, no texto de relleno.
- Rechaza cualquier variante con: tarjetas redondeadas idénticas con sombra gris, degradados como fondo, etiquetas en mayúsculas sobre los títulos, una palabra del titular resaltada en color, íconos 3D o fotos de stock genéricas.
- Pantallas a generar, en este orden: portada, servicio (firma electrónica), portafolio, detalle de proyecto, artículo del blog, contacto.
- No redactes afirmaciones legales, técnicas ni de certificación ("oficial", "homologado", "acreditado", algoritmos, leyes). Usa solo el texto provisto; si falta, deja el texto de ejemplo marcado entre corchetes.
- Sin fuente monoespaciada, sin separadores con punto medio (A • B) y sin encabezados de tabla en mayúsculas.
- Los conceptos de layout ("rack", "unidades", "binario") nunca aparecen en el texto visible, salvo en la página Nosotros al contar el origen del logo.
- El logo es el archivo oficial, no se reconstruye con texto.
- La navegación principal es: Servicios, Proyectos, Blog, Nosotros, Contacto. Las categorías de servicio van dentro del menú Servicios.
- En el hero, las barras del motivo van inclinadas en perspectiva como en el logo (no paralelogramos) y ocupan al menos la mitad del ancho en escritorio.
- Texto mínimo de 14 px; el texto secundario usa `muted`, nunca un gris más claro.

## 15. Pendientes

- Validar Archivo expandido con el logotipo real a tamaño de titular; si choca con el wordmark, probar Archivo `wdth` 112.
- Definir el ícono de estado de cada proyecto del portafolio (activo, interno, reemplazado, archivado, en desarrollo).
- Conseguir fotografía propia o decidir que el sitio no usa fotografía fuera del portafolio.
