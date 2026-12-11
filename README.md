# 🍔 El Buen Sabor - Frontend

Este repositorio contiene el frontend completo de **El Buen Sabor**, una plataforma web de pedidos y gestión para una hamburguesería de Godoy Cruz (Mendoza). Es una sola aplicación que muestra a cada usuario lo suyo:

- 🧑‍💻 **Portal web** – para los clientes: catálogo, carrito, pago y seguimiento de sus órdenes
- 🛠️ **Portal de administración** – para el personal: cajero, cocinero, repartidor y administrador

Se comunica con el backend desarrollado en Java + Spring Boot: [Buen-Sabor-BP](https://github.com/biancaperrotta2/Buen-Sabor-BP).

## 👥 Integrantes del equipo

- [@biancaperrotta2](https://www.github.com/biancaperrotta2)

## 📦 Tecnologías principales utilizadas

- React 19 + Vite
- TypeScript
- React Router DOM
- Tailwind CSS
- Recharts (gráficos)
- SheetJS y jsPDF (exportar a Excel y PDF)
- Leaflet (mapa de direcciones)
- Mercado Pago SDK
- Firebase y Google Sign-In

## ⚙️ Instalación y ejecución

### 🔹 1. Clonar el repositorio

```bash
git clone https://github.com/biancaperrotta2/FRONT-buen-sabor.git
cd FRONT-buen-sabor
```

### 🔹 2. Configurar las variables de entorno

Copiar `.env.example` como `.env` y completar:

```
VITE_MP_PUBLIC_KEY=...
VITE_GOOGLE_CLIENT_ID=...
```

### 🔹 3. Instalar dependencias y levantar el servidor

```bash
npm install
npm run dev
```

Abrir http://localhost:5173. Las cuentas de prueba están en el README del backend.

## 🗂️ Estructura del repositorio

```
FRONT-buen-sabor/
│
├── src/
│   ├── pages/         → Una pantalla por archivo (cliente, empleados y admin)
│   ├── components/    → Piezas reutilizables (diálogos, tablas, formularios, mapa)
│   ├── services/      → Llamadas al backend, agrupadas por recurso
│   ├── context/       → Sesión y carrito
│   ├── hooks/         → Tablas paginadas
│   ├── utils/         → Funciones de apoyo (unidades, Excel, PDF)
│   └── AppRoutes.tsx  → Rutas y el rol que pide cada una
│
├── public/            → Imágenes y favicon
└── README.md          → Este archivo
```

## 📌 Requisitos

- Node.js 18 o superior
- Backend en funcionamiento en: http://localhost:8080
- Variables de entorno configuradas (ver `.env.example`)

## 📅 Última actualización

📆 2026-12-10
