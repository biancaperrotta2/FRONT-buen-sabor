import { useLocation, useNavigate } from "react-router-dom";
import { CONTACTO, irASeccion, type SeccionInicio } from "../utils/secciones";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

const SECCIONES: { id: SeccionInicio; texto: string }[] = [
  { id: "como-funciona", texto: "¿Cómo funciona?" },
  { id: "nosotros", texto: "Sobre nosotros" },
  { id: "donde-estamos", texto: "Dónde estamos" },
];

export const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario } = useAuth();

  return (
    <footer>
      {/* PARTE DE REDES */}
      <div className="bg-carbon py-14 flex justify-center gap-10 flex-col items-center">
        <button type="button" onClick={() => navigate(usuario ? "/menupage" : "/")} className="cursor-pointer" aria-label={usuario ? "El Buen Sabor, ir al catálogo" : "El Buen Sabor, ir al inicio"}>
          <Logo tono="oscuro" tamanio="lg" conBajada />
        </button>
        <nav aria-label="Secciones del inicio" className="flex flex-wrap justify-center gap-x-8 gap-y-3 px-4">
          {SECCIONES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => irASeccion(navigate, location.pathname, s.id)}
              className="text-sm text-white/70 tracking-wide hover:text-mostaza transition-colors cursor-pointer"
            >
              {s.texto}
            </button>
          ))}
        </nav>
        <div className="flex justify-center items-center gap-8">
          {CONTACTO.redes.map((r) => (
            <a
              key={r.nombre}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${r.nombre} de El Buen Sabor`}
              title={r.nombre}
            >
              <img src={r.icono} alt="" className="w-9 h-9 opacity-85 hover:opacity-100 transition-opacity" />
            </a>
          ))}
        </div>
      </div>
      {/* PARTE DE DERECHOS DE AUTOR */}
      <div className="bg-black py-5 flex justify-center items-center border-t border-white/5">
        <span className="text-xs text-white/50 tracking-wide">
          © 2026 El Buen Sabor · Hecho en Godoy Cruz, Mendoza
        </span>
      </div>
    </footer>
  );
};

export default Footer;
