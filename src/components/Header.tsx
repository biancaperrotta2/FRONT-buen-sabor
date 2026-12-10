import { useNavigate, useLocation } from "react-router-dom";
import CarritoDesplegable from "../components/CarritoDesplegable";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useCarrito } from "../context/CarritoContext";
import { irASeccion } from "../utils/secciones";
import Logo from "./Logo";

const ESTILO_NAV =
  "relative cursor-pointer py-1 after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-mostaza after:transition-transform after:duration-300 hover:text-mostaza hover:after:scale-x-100";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, logout } = useAuth();
  const { carritoAbierto: mostrarCarrito, setCarritoAbierto: setMostrarCarrito, productos } = useCarrito();
  const cantidadEnCarrito = productos.reduce((n, p) => n + p.cantidad, 0);
  const [menuUsuarioVisible, setMenuUsuarioVisible] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuUsuarioVisible(false);
      }
    };
    if (menuUsuarioVisible) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuUsuarioVisible]);

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center h-20 md:h-24 px-4 md:px-6 lg:px-10 gap-3 bg-carbon/90 backdrop-blur-md border-b border-white/10">
      <button type="button" onClick={() => navigate(usuario ? "/menupage" : "/")} className="cursor-pointer" aria-label={usuario ? "El Buen Sabor, ir al catálogo" : "El Buen Sabor, ir al inicio"}>
        <span className="md:hidden"><Logo tono="oscuro" tamanio="sm" /></span>
        <span className="hidden md:inline-flex"><Logo tono="oscuro" tamanio="md" /></span>
      </button>

      <nav className="hidden md:flex gap-8 lg:gap-12 text-pan/90 font-sans font-medium text-[0.95rem] items-center">
        <button type="button" onClick={() => irASeccion(navigate, location.pathname, "nosotros")} className={ESTILO_NAV}>
          Nosotros
        </button>
        <button type="button" onClick={() => navigate("/menupage")} className={ESTILO_NAV}>
          Burgers
        </button>
        <button type="button" onClick={() => irASeccion(navigate, location.pathname, "donde-estamos")} className={ESTILO_NAV}>
          Contacto
        </button>
      </nav>

      <div className="flex gap-2 md:gap-4 items-center relative">
        {usuario ? (
          <>
            <div className="relative inline-flex items-center" ref={menuRef}>
              <button
                onClick={() => setMenuUsuarioVisible((v) => !v)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white border border-white/30 rounded-full hover:border-mostaza hover:text-mostaza transition-colors cursor-pointer"
                aria-haspopup="true"
                aria-expanded={menuUsuarioVisible}
                type="button"
              >
                {usuario.nombre}
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    menuUsuarioVisible ? "rotate-180" : "rotate-0"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {menuUsuarioVisible && (
                <div className="absolute right-0 top-full mt-2 w-48 overflow-hidden bg-carbon border border-white/10 rounded-lg shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6)] z-50 py-1">
                  <button
                    onClick={() => {
                      navigate("/mis-pedidos");
                      setMenuUsuarioVisible(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-white/90 hover:bg-white/5 hover:text-mostaza transition-colors cursor-pointer"
                  >
                    Mis órdenes
                  </button>
                  {usuario.rol === "CLIENTE" && (
                    <button
                      onClick={() => {
                        navigate("/mis-direcciones");
                        setMenuUsuarioVisible(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-white/90 hover:bg-white/5 hover:text-mostaza transition-colors cursor-pointer"
                    >
                      Mis direcciones
                    </button>
                  )}
                  <button
                    onClick={() => {
                      navigate("/mi-perfil");
                      setMenuUsuarioVisible(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-white/90 hover:bg-white/5 hover:text-mostaza transition-colors cursor-pointer"
                  >
                    Mi perfil
                  </button>
                  <button
                    onClick={() => {
                      logout("/");
                      setMenuUsuarioVisible(false);
                      navigate("/");
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-white/90 hover:bg-white/5 hover:text-mostaza transition-colors cursor-pointer"
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setMostrarCarrito((prev) => !prev)}
              className="relative flex items-center gap-2 bg-mostaza text-carbon font-semibold text-sm px-4 py-2 rounded-full hover:bg-amber-300 transition-colors cursor-pointer"
              aria-label={`Mi orden, ${cantidadEnCarrito} productos`}
              aria-expanded={mostrarCarrito}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 7h12l-1 13H7L6 7Z" />
                <path d="M9 7V5a3 3 0 0 1 6 0v2" />
              </svg>
              <span className="hidden sm:inline">Mi orden</span>
              {cantidadEnCarrito > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-carbon text-mostaza text-xs font-bold leading-5 text-center tabular-nums">
                  {cantidadEnCarrito}
                </span>
              )}
            </button>

            {mostrarCarrito && <CarritoDesplegable />}
          </>
        ) : (
          <>
            <button
              onClick={() => navigate("/registro")}
              className="px-2 md:px-4 py-2 text-sm font-medium text-white hover:text-mostaza transition-colors cursor-pointer"
            >
              Registrate
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-4 md:px-5 py-2 text-sm font-semibold text-carbon bg-mostaza rounded-full hover:bg-amber-300 transition-colors cursor-pointer"
            >
              Ingresar
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
