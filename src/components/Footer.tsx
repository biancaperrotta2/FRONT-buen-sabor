import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CONTACTO, irASeccion, type SeccionInicio } from "../utils/secciones";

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
      <div className="bg-zinc-900 py-12 flex justify-center gap-10 flex-col items-center ">
        <div className="flex flex-col gap-4 justify-center items-center ">
          <button
            type="button"
            onClick={() => navigate(usuario ? "/menupage" : "/")}
            className="text-xl font-medium tracking-wider text-white hover:scale-110 hover:font-bold transform transition-all duration-300 cursor-pointer"
          >
            EL BUEN SABOR BURGER´S
          </button>
          <span className="text-sm font-medium tracking-wider text-[#C68F4D]">
            GODOY CRUZ · MENDOZA
          </span>
        </div>
        <nav aria-label="Secciones del inicio" className="flex flex-wrap justify-center gap-x-8 gap-y-3 px-4">
          {SECCIONES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => irASeccion(navigate, location.pathname, s.id)}
              className="text-sm text-gray-300 tracking-wide hover:text-white underline-offset-4 hover:underline cursor-pointer"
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
              <img src={r.icono} alt="" className="w-10 h-10 hover:scale-116 transform transition-all duration-300" />
            </a>
          ))}
        </div>
      </div>
      {/* PARTE DE DERECHOS DE AUTOR */}
      <div className="bg-[#1E1E1E] py-10 flex justify-center items-center">
        <span className="text-white tracking-tighter font-sm hover:font-semibold hover:tracking-widest transition-all duration-300 ">
          EL BUEN SABOR 2025 ©
        </span>
      </div>
    </footer>
  );
};

export default Footer;
