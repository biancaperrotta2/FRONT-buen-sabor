import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

const NOMBRE_ROL: Record<string, string> = {
    ADMIN: 'Administración',
    CAJERO: 'Caja',
    COCINERO: 'Cocina',
    REPARTIDOR: 'Delivery',
    EMPLEADO: 'Empleado',
}

const ESTILO_BOTON =
    'cursor-pointer text-sm text-white/85 border border-white/20 rounded-full px-4 py-1.5 hover:border-mostaza hover:text-mostaza transition-colors'

export const HeaderAdmin = () => {
    const navigate = useNavigate()
    const { usuario, logout } = useAuth()

    const handleLogout = () => {
        logout('/')
        navigate('/')
    }

    const rol = usuario?.rol ?? 'ADMIN'

    return (
        <header className='w-full h-16 bg-carbon border-b border-white/10 flex justify-between items-center px-6'>
            <button
                type='button'
                onClick={() => navigate(usuario?.rol === 'COCINERO' ? '/cocina' : '/admin')}
                className='cursor-pointer'
                aria-label='Ir al panel principal'
            >
                <Logo tono='oscuro' tamanio='sm' conBajada={false} />
            </button>
            <div className='flex items-center gap-3'>
                {usuario && (
                    <span className='text-white/90 text-sm'>{usuario.nombre}</span>
                )}
                <span className='px-2.5 py-1 rounded-full bg-mostaza text-carbon text-xs font-semibold tracking-wide'>
                    {NOMBRE_ROL[rol] ?? rol}
                </span>
                <button onClick={() => navigate('/mi-perfil')} className={ESTILO_BOTON}>
                    Mi perfil
                </button>
                <button onClick={handleLogout} className={ESTILO_BOTON}>
                    Cerrar sesión
                </button>
            </div>
        </header>
    )
}

export default HeaderAdmin
