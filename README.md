# El Buen Sabor — Frontend

Aplicación web de **El Buen Sabor**: el sitio del cliente (catálogo, carrito, pago y seguimiento de sus órdenes) y los paneles de los empleados (cajero, cocina, repartidor) y del administrador (catálogo, stock, promociones, empleados, clientes, facturas y reportes), en una sola aplicación que muestra a cada rol lo suyo.

- **Backend (Spring Boot):** <https://github.com/biancaperrotta2/Buen-Sabor-BP> — tiene que estar corriendo en `http://localhost:8080`.
- **Diagrama de clases (UML):** en el repositorio del backend, [`docs/uml`](https://github.com/biancaperrotta2/Buen-Sabor-BP/tree/main/docs/uml).

| | |
|---|---|
| Lenguaje | TypeScript |
| Librería | React 19 + React Router 7 |
| Build / servidor de desarrollo | Vite 6 |
| Estilos | Tailwind CSS 4 |
| Gráficos y Excel | Recharts, SheetJS (`xlsx`) |
| Mapas | Leaflet + OpenStreetMap (búsqueda de direcciones con Nominatim) |
| Pagos | `@mercadopago/sdk-react` (botón Wallet de Checkout Pro) |
| Ingreso | JWT del backend, Google Identity Services, Firebase Auth (recuperar contraseña) |

---

## 1. Cómo levantarlo

### Requisitos
- **Node.js 18 o superior** (con npm).
- El **backend corriendo** en `http://localhost:8080` (ver su README). La dirección está en [`src/api/client.ts`](src/api/client.ts) (`API_BASE`).

### Configuración
Copiar [`.env.example`](.env.example) como `.env` y completar:

| Variable | Qué es |
|---|---|
| `VITE_MP_PUBLIC_KEY` | Public Key de Mercado Pago. Tiene que ser de la **misma aplicación** que el Access Token del backend. |
| `VITE_GOOGLE_CLIENT_ID` | Client ID de OAuth de Google. Igual al `google.oauth.client-id` del backend. |

`.env` no se versiona. Después de cambiarlo hay que reiniciar Vite.

### Arrancar

```bash
npm install
npm run dev
```

Abrir **http://localhost:5173**. El backend solo acepta pedidos desde `localhost:5173` y `localhost:3000` (CORS).

Con la base vacía, el backend carga solo el catálogo y las cuentas de prueba (admin, cajero, cocinero, repartidor y cliente); los emails y contraseñas están en la sección [Datos iniciales](https://github.com/biancaperrotta2/Buen-Sabor-BP#datos-iniciales) del README del backend.

Otros comandos:

```bash
npm run build                           # chequea los tipos y genera la versión de producción en dist/
npm run preview                         # sirve esa versión para probarla
npm run lint                            # ESLint
npx tsc -p tsconfig.app.json --noEmit   # solo chequeo de tipos
```

---

## 2. Qué ve cada rol

| Rol | Pantallas |
|---|---|
| Visitante | Inicio (`/`), catálogo (`/menupage`), registro (`/registro`), ingreso (`/login`, `/loginemail`), recuperar contraseña |
| **Cliente** | Carrito y pago, **Mis órdenes** (`/mis-pedidos`), **Mis direcciones** (`/mis-direcciones`, con mapa), **Mi perfil** (`/mi-perfil`); aviso automático si le cancelan una orden |
| **Cajero** | **Órdenes** (`/caja`): tabla con filtros, aceptar o rechazar, cobro en efectivo, verificar pago de Mercado Pago, entregar retiros, pagos para devolver |
| **Cocinero** | **Cocina** (`/cocina`): pedidos en preparación con productos y aclaraciones, Demorado / Listo; **Semielaborados**, productos e insumos |
| **Repartidor** | `/repartidor`: pedidos para tomar, mapa de la dirección, cobro y entrega |
| **Administrador** | **Administración** (`/admin`): interruptor del local y gráficos de stock, más vendidos e ingresos con exportación a Excel; Categorías, Insumos (con existencias), Semielaborados (con lotes), Productos (con receta), Promociones, Empleados, Clientes, Facturas y Reportes |

Las rutas protegidas usan [`ProtectedRoute`](src/components/ProtectedRoute.tsx), que confirma el rol contra el backend (`GET /sesion`) en lugar de confiar en el token guardado en el navegador. Todas las rutas están en [`src/AppRoutes.tsx`](src/AppRoutes.tsx).

---

## 3. Estructura y recorrido por el código

```
src/
├── main.tsx              Punto de entrada: inicializa Mercado Pago y el router
├── AppRoutes.tsx         Todas las rutas, con el rol que pide cada una
├── api/client.ts         apiFetch: agrega el JWT, traduce errores, maneja el 401
├── context/              Estado global: sesión, carrito, catálogo del admin
├── services/             Una función por endpoint del backend, agrupadas por recurso
├── hooks/                Lógica reutilizable (tablas paginadas, etc.)
├── pages/                Una pantalla por archivo
├── components/           Piezas reutilizables (diálogos, tablas, formularios, mapa)
├── classes/              Tipos de dominio (Artículo, Promoción, Categoría…)
├── utils/                Funciones puras: unidades, formas de pago, imágenes, Excel
└── firebase/             Configuración pública de Firebase
```

### Comunicación con el backend
- [`api/client.ts`](src/api/client.ts): `apiFetch` agrega `Authorization: Bearer <token>`, convierte los errores del backend en mensajes legibles (`mensajeDeError`) y, ante un 401 con sesión abierta, cierra la sesión y vuelve al ingreso.
- [`services/`](src/services): una función por endpoint, por ejemplo [`pedidoService.ts`](src/services/pedidoService.ts) (crear pedido, mis pedidos, pagar, verificar pago) u [`ordenesService.ts`](src/services/ordenesService.ts) (tablas de Órdenes y Cocina).

### Sesión
[`context/AuthContext.tsx`](src/context/AuthContext.tsx) guarda el JWT en `localStorage` (`buensabor_token`) y ofrece `login`, `loginConGoogle`, `loginConFirebase` y `logout`. Después de ingresar, [`utils/rutasPorRol.ts`](src/utils/rutasPorRol.ts) lleva a cada rol a su pantalla.

### Catálogo y carrito
- [`components/ContenedorMenu.tsx`](src/components/ContenedorMenu.tsx): buscador en vivo, categorías, "Ordenar por" y paginado; junta productos, promociones e insumos que se venden directo (bebidas).
- [`context/CarritoContext.tsx`](src/context/CarritoContext.tsx): un solo carrito para toda la app (guardado en `localStorage`), tipo de entrega, dirección, costo de envío real de la ciudad y 10 % de descuento por retiro, con la misma cuenta que hace el backend.
- Flujo de compra: [`CarritoDesplegable`](src/components/CarritoDesplegable.tsx) → [`ModalFactura`](src/components/ModalFactura.tsx) (forma de pago) → [`MercadoPagoChechout`](src/components/MercadoPagoChechout.tsx) (botón de Mercado Pago) → [`pages/Aprobado.tsx`](src/pages/Aprobado.tsx) (al volver, consulta el estado real del pago).
- [`pages/MisPedidos.tsx`](src/pages/MisPedidos.tsx): pendientes y pasadas, "Ordenar por", detalle, factura, repetir orden y retomar un pago pendiente. [`components/AvisoCancelacion.tsx`](src/components/AvisoCancelacion.tsx) avisa si el local canceló una orden.

### Paneles de empleados
- [`components/TablaPedidos.tsx`](src/components/TablaPedidos.tsx) y [`components/DialogoOrden.tsx`](src/components/DialogoOrden.tsx): la tabla y el diálogo de una orden (detalles, productos, factura, cambio de estado según el rol), compartidos por [`pages/Caja.tsx`](src/pages/Caja.tsx) y [`pages/Cocina.tsx`](src/pages/Cocina.tsx).
- [`pages/Repartidor.tsx`](src/pages/Repartidor.tsx): pedidos para tomar y entregas en curso.

### Administración
- Todas las tablas del admin usan [`hooks/useTablaServidor.ts`](src/hooks/useTablaServidor.ts): búsqueda (con espera de 400 ms), paginado y orden en tres estados hechos **en el backend**, con [`EncabezadoOrdenable`](src/components/EncabezadoOrdenable.tsx) y [`Paginador`](src/components/Paginador.tsx).
- [`pages/Admin.tsx`](src/pages/Admin.tsx): panel con [`InterruptorLocal`](src/components/InterruptorLocal.tsx) y gráficos (Recharts) exportables a Excel ([`utils/excel.ts`](src/utils/excel.ts)).
- [`pages/ArticuloManufacturado.tsx`](src/pages/ArticuloManufacturado.tsx) (productos con receta y foto), [`pages/Insumo.tsx`](src/pages/Insumo.tsx) con [`components/ExistenciasInsumo.tsx`](src/components/ExistenciasInsumo.tsx) (compras), [`pages/Semielaborados.tsx`](src/pages/Semielaborados.tsx) (lotes), [`pages/Promociones.tsx`](src/pages/Promociones.tsx).
- [`components/InputNumerico.tsx`](src/components/InputNumerico.tsx): campo numérico que permite borrar el cero inicial (un `<input type="number">` controlado no lo deja).

### Direcciones y mapa
[`components/MapaUbicacion.tsx`](src/components/MapaUbicacion.tsx) (Leaflet) y [`components/FormularioDireccion.tsx`](src/components/FormularioDireccion.tsx): el cliente marca su casa en el mapa; las coordenadas viajan con el pedido y el cajero y el repartidor las ven.

---

## Identidad visual

Paleta (carbón con mostaza como único acento), tipografías (Boldonse para títulos, Outfit para texto, instaladas como paquetes), logo y reglas de cada superficie: ver [DESIGN.md](DESIGN.md). El contexto de producto está en [PRODUCT.md](PRODUCT.md).

## 4. Integrantes
- Cerutti Paolo
- Perrotta Bianca
