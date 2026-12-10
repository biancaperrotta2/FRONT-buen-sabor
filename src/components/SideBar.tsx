import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const estiloLink = ({ isActive }: { isActive: boolean }) =>
    `block whitespace-nowrap rounded-md px-3 py-2 text-[0.95rem] transition-colors ${
        isActive
            ? 'bg-mostaza text-carbon font-semibold'
            : 'text-white/75 hover:bg-white/5 hover:text-white'
    }`;

// El cocinero también usa el panel: Cocina y los artículos (Productos, Semielaborados e Insumos,
// enunciado: "tiene el control de los artículos"). El resto es de administración.
const SECCIONES_ADMIN = [
    { ruta: '/admin', texto: 'Inicio' },
    { ruta: '/ventas-del-dia', texto: 'Ventas del día' },
    { ruta: '/categorias', texto: 'Categorías' },
    { ruta: '/insumos', texto: 'Insumos' },
    { ruta: '/compras', texto: 'Compras' },
    { ruta: '/semielaborados', texto: 'Semielaborados' },
    { ruta: '/manufacturados', texto: 'Productos' },
    { ruta: '/promociones', texto: 'Promociones' },
    { ruta: '/empleados', texto: 'Empleados' },
    { ruta: '/clientes', texto: 'Clientes' },
    { ruta: '/reportes', texto: 'Reportes' },
    { ruta: '/facturas', texto: 'Facturas' },
];

const SECCIONES_COCINERO = [
    { ruta: '/cocina', texto: 'Cocina' },
    { ruta: '/manufacturados', texto: 'Productos' },
    { ruta: '/semielaborados', texto: 'Semielaborados' },
    { ruta: '/insumos', texto: 'Insumos' },
];

export const SideBar: React.FC = () => {
    const { usuario } = useAuth();
    const secciones = usuario?.rol === 'COCINERO' ? SECCIONES_COCINERO : SECCIONES_ADMIN;
    return (
        <aside className='flex flex-col bg-carbon-claro w-40 shrink-0 px-2.5 py-5 border-r border-white/5'>
            <h2 className='px-3 pb-3 text-xs font-sans font-semibold uppercase tracking-[0.18em] text-mostaza'>
                Secciones
            </h2>
            <nav className='flex flex-col gap-1'>
                {secciones.map((s) => (
                    <NavLink key={s.ruta} to={s.ruta} end className={estiloLink}>
                        {s.texto}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default SideBar
