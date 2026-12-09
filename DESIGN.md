# DESIGN.md — El Buen Sabor

Sistema visual de la hamburguesería. Una sola identidad para todo el sistema: el lado del cliente es más de marca y los paneles del personal son sobrios. La estructura de cada pantalla sigue las figuras del enunciado; lo que define este documento es la estética.

## Personalidad

Hamburguesería de barrio de Godoy Cruz que creció. Cercana, con voseo mendocino, orgullosa de lo casero, pero ordenada y profesional. Minimalista y nocturna: fondos carbón, fotos de producto protagonistas, un solo color de acento (mostaza) y títulos anchos y pesados que se leen de lejos. Referencia de dirección: la landing conceptual HUMO (Behance, Magali Corbetta), tomada como inspiración de tipografía y tono, no copiada.

## Paleta

Todo está definido en `src/index.css` (`@theme`). Las escalas estándar de Tailwind se redefinieron para que las clases existentes tomen la paleta sin tocar cada pantalla:

| Rol | Token | Valor | Uso |
|---|---|---|---|
| Carbón | `carbon` / `gray-*` / `zinc-*` | `#1c1815` (grises cálidos) | Encabezados, menú lateral, texto, superficies oscuras |
| Mostaza | `mostaza` / `amber-*` / `yellow-*` | `#f2b52c` | Botón principal (siempre con texto carbón), elemento activo, acentos |
| Ketchup | `ketchup` / `red-*` | `#c8331f` | Errores, alertas, "Sin stock", precios destacados del catálogo |
| Pepino | `pepino` / `green-*` | `#567f2c` | Éxito, "Activo", stock suficiente |
| Denim | `blue-*` | `#3f6a8a` | Estados informativos |
| Pan tostado | `pan` | `#f5e6d3` | Texto principal sobre fondos oscuros |
| Kraft / Crema | `kraft` / `crema` | `#f6efe2` / `#fbf7f0` | Recuadro de la empresa en la factura (ya no se usan como fondo del cliente) |

Reglas:
- La mostaza es el único acento: botones principales, el punto del logo, precios, palabras destacadas de los títulos, la franja del inicio y "La más pedida".
- El botón principal es mostaza con texto carbón. Nunca texto blanco sobre mostaza (no llega al contraste mínimo).
- El ketchup queda solo para errores, alertas y "Sin stock".
- Los textos secundarios usan la escala gris cálida, nunca un gris neutro.
- Los colores de gráficos (Admin) y el marcador del mapa usan los mismos valores.

## Tipografía

Las dos fuentes están instaladas como paquetes (`@fontsource/boldonse`, `@fontsource-variable/outfit`).

- **Boldonse** (`font-display`, clase `.titulo-cartel`): títulos en mayúsculas, anchos y pesados. Solo del lado del cliente: logo, títulos del inicio y del catálogo, nombres de las tarjetas, franja en movimiento. Es muy ancha: usar un tamaño menos que con una condensada y `line-height` 1.32.
- **Outfit** (`font-sans`): todo el texto, botones, formularios, tablas y los títulos de los paneles (`h1`–`h3` usan Outfit semibold por defecto).
- **El punto final:** los títulos del cliente terminan con un punto mostaza (`Dónde estamos.`, `Nuestro staff.`), igual que el logo.
- Precios y cantidades en tablas usan números de ancho fijo (`tabular-nums`, aplicado por defecto en `td`).

## Logo

`src/components/Logo.tsx`:
- `Logo`: "EL BUEN SABOR" en Boldonse con el **punto final en mostaza**. Props `tono` (`oscuro`/`claro`), `tamanio` (`sm`/`md`/`lg`), `conBajada` ("Hamburguesas · Godoy Cruz", solo en el pie). Va en los encabezados del cliente y de todos los paneles y en el pie.
- `SelloBuenSabor`: círculo mostaza con la hamburguesa en carbón. Es el ícono: favicon (`public/favicon.svg`) y factura (vista previa HTML como SVG y PDF dibujado con Java2D en `FacturaDocumentRenderer` del backend, porque OpenPDF no lee SVG).

## Superficies

- **Cliente (inicio y catálogo):** todo sobre carbón (`carbon` y `carbon-claro` alternados), fotos grandes con capa oscura, botones redondeados (`rounded-full`): principal mostaza, secundario con borde pan que se vuelve mostaza al pasar el mouse.
- **Franja en movimiento** (`FranjaProductos`): banda mostaza debajo del inicio con los nombres reales del menú (promos y productos) separados por puntos carbón. Se detiene si el sistema pide menos movimiento.
- **Tarjetas del catálogo** (`CardMenu`): carbón, foto 4:3, nombre en Boldonse, descripción de dos líneas, precio mostaza, categoría y la etiqueta **"La más pedida"** en el artículo más vendido del último año que siga a la venta (`GET /local/mas-pedido`, público).
- **Formularios y modales** (ingreso, registro, carrito, detalle de producto) siguen claros para que se lean bien al completar datos.
- **Paneles (admin, caja, cocina, repartidor):** encabezado carbón de 64 px con el sello y el rol en una etiqueta mostaza; menú lateral carbón con la sección activa resaltada en mostaza; contenido sobre fondo claro con tablas legibles. Sin decoración extra: la marca vive en los detalles.

## Detalles del navegador

Selección de texto mostaza con texto carbón, cursor de escritura mostaza, anillo de foco mostaza oscuro con separación de 2 px, barras de desplazamiento en gris cálido.

## Movimiento

Un único momento con movimiento: la franja del inicio. El resto son transiciones de color en hover (botones, enlaces del menú con subrayado mostaza) y un leve zoom de la foto en las tarjetas del catálogo. Nada de entradas animadas por sección.

## Responsive

En celular el encabezado del cliente muestra el nombre con punto en tamaño chico, sin la navegación por secciones (esos enlaces están en el pie de página), y el botón "Mi orden" queda solo con el ícono y la cantidad.
