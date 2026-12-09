# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Clientes** de Godoy Cruz y el Gran Mendoza que piden hamburguesas para delivery o retiro, mayormente desde el celular, a la noche (el local abre de 18:00 a 00:00).
- **Empleados** del local trabajando en turno: cajero (acepta, cobra, entrega retiros), cocinero (prepara, marca demorado/listo), repartidor (toma y entrega deliverys). Usan la app en una pantalla del mostrador, la cocina o el celular, con apuro.
- **Administrador** (dueño/encargado): catálogo, recetas, stock, promociones, empleados, clientes, facturas y reportes.

## Product Purpose
Sistema de pedidos y gestión de El Buen Sabor: el cliente arma su pedido y paga (efectivo, Mercado Pago o cripto simulada); el local lo acepta, lo cocina, lo entrega y factura; el admin controla costos y stock. Es la tesis de facultad de Cerutti Paolo y Perrotta Bianca, que se defiende en vivo el 15/12/2026.

## Positioning
Una hamburguesería de barrio de Godoy Cruz que creció: lo casero (recetas propias, stock por receta) manejado con orden de cadena chica.

## Operating Context
- Demo en vivo ante un tribunal, recorriendo cliente → cajero → cocina → repartidor → admin.
- Las pantallas siguen las figuras del enunciado (`Proyecto - El Buen Sabor.pdf`): se respeta la estructura y ubicación de los elementos; la estética es libre.

## Capabilities and Constraints
- React 19 + TypeScript + Vite + Tailwind 4; backend Spring Boot en `localhost:8080`.
- Fotos de productos reales en Cloudinary.
- Una sola aplicación para todos los roles; cada rol ve sus pantallas.

## Brand Commitments
- Nombre: **El Buen Sabor**. Sucursal "Casa Central", Panamericana 1321, Godoy Cruz.
- Voz: cercana, voseo rioplatense/mendocino, orgullosa de lo casero, clara y profesional; nada de exageraciones de marketing.
- Decisiones visuales confirmadas por la usuaria (2026-12-09): identidad común en todo el sistema (cliente más de marca, paneles sobrios); paleta carbón + mostaza/cheddar + ketchup + crema kraft; títulos condensados + texto sans legible, fuentes instaladas en el proyecto; logo simple propio (isotipo de hamburguesa + nombre).

## Evidence on Hand
- Catálogo real cargado (30 productos con foto, 5 combos, 12 bebidas).
- Imágenes del inicio en `public/assets/img`.
- No hay testimonios, premios, cifras de ventas ni historia del local: no inventarlos.

## Product Principles
1. Pedir tiene que ser rápido y sin sorpresas: el precio, el envío y la hora que ve el cliente son los que cobra el local.
2. En los paneles manda la claridad bajo apuro: estado del pedido, qué falta y qué botón tocar.
3. Lo casero se cuenta con hechos del catálogo, no con adjetivos.
4. Cada acción importante es un botón con texto, visible.
