# DESIGN.md — El Buen Sabor

Sistema visual de la hamburguesería. Una sola identidad para todo el sistema: el lado del cliente es más de marca y los paneles del personal son sobrios. La estructura de cada pantalla sigue las figuras del enunciado; lo que define este documento es la estética.

## Personalidad

Hamburguesería de barrio de Godoy Cruz que creció. Cercana, con voseo mendocino, orgullosa de lo casero, pero ordenada y profesional. Inspirada en el cartel de un local de comida y en el papel de envolver: tipografía condensada, colores de parrilla y condimentos, fondos de papel kraft.

## Paleta

Todo está definido en `src/index.css` (`@theme`). Las escalas estándar de Tailwind se redefinieron para que las clases existentes tomen la paleta sin tocar cada pantalla:

| Rol | Token | Valor | Uso |
|---|---|---|---|
| Carbón | `carbon` / `gray-*` / `zinc-*` | `#1c1815` (grises cálidos) | Encabezados, menú lateral, texto, superficies oscuras |
| Mostaza | `mostaza` / `amber-*` / `yellow-*` | `#f2b52c` | Botón principal (siempre con texto carbón), elemento activo, acentos |
| Ketchup | `ketchup` / `red-*` | `#c8331f` | Errores, alertas, "Sin stock", precios destacados del catálogo |
| Pepino | `pepino` / `green-*` | `#567f2c` | Éxito, "Activo", stock suficiente |
| Denim | `blue-*` | `#3f6a8a` | Estados informativos |
| Kraft | `kraft` | `#f6efe2` | Fondo del catálogo y de secciones del inicio |
| Crema | `crema` | `#fbf7f0` | Tarjeta del catálogo, secciones claras |

Reglas:
- El botón principal es mostaza con texto carbón. Nunca texto blanco sobre mostaza (no llega al contraste mínimo).
- Los textos secundarios usan la escala gris cálida, nunca un gris neutro.
- Los colores de gráficos (Admin) y el marcador del mapa usan los mismos valores.

## Tipografía

Las dos fuentes están instaladas como paquetes (`@fontsource-variable/oswald`, `@fontsource-variable/inter`); no se cargan desde internet.

- **Oswald** (`font-display`, clase `.titulo-cartel`): títulos en mayúsculas, condensados, como un cartel. Se usa en `h1`/`h2`/`h3`, en el logo, en la navegación del cliente y en precios grandes.
- **Inter** (`font-sans`): todo el texto de lectura, formularios y tablas.
- Precios y cantidades en tablas usan números de ancho fijo (`tabular-nums`, aplicado por defecto en `td`).

## Logo

`src/components/Logo.tsx`:
- `SelloBuenSabor`: círculo mostaza con la hamburguesa en carbón (pan con sésamo, cheddar derretido, medallón, pan). Es el isotipo.
- `Logo`: sello + "EL BUEN SABOR" en Oswald + bajada "Hamburguesas · Godoy Cruz". Props `tono` (`oscuro`/`claro`), `tamanio` (`sm`/`md`/`lg`), `conBajada`.

Dónde está: encabezado del cliente, encabezado de los paneles, Caja/Cocina/Entregas, pie de página, pantallas de ingreso y registro, favicon (`public/favicon.svg`) y facturas (vista previa HTML como SVG y PDF dibujado con Java2D en `FacturaDocumentRenderer` del backend, porque OpenPDF no lee SVG).

## Superficies

- **Cliente (inicio y catálogo):** fotos grandes con capa oscura en degradé, bloques carbón alternados con kraft/crema, tarjetas de hamburguesa con foto 4:3 sobre carbón, botones redondeados (`rounded-full`).
- **Paneles (admin, caja, cocina, repartidor):** encabezado carbón de 64 px con el sello y el rol en una etiqueta mostaza; menú lateral carbón con la sección activa resaltada en mostaza; contenido sobre fondo claro con tablas legibles. Sin decoración extra: la marca vive en los detalles.

## Detalles del navegador

Selección de texto mostaza con texto carbón, cursor de escritura mostaza, anillo de foco mostaza oscuro con separación de 2 px, barras de desplazamiento en gris cálido.

## Movimiento

Solo transiciones de color en los estados hover (botones, enlaces del menú con subrayado mostaza que crece desde la izquierda). Nada de entradas animadas por sección.

## Responsive

En celular el encabezado del cliente muestra el sello y el nombre en una línea, sin la navegación por secciones (esos enlaces están en el pie de página), y el botón "Mi orden" queda solo con el ícono y la cantidad.
