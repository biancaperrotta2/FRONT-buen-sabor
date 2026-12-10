import { useCallback, useEffect, useState } from "react";
import Logo from "../components/Logo";
import { useNavigate } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { GiForkKnifeSpoon } from "react-icons/gi";
import { useAuth } from "../context/AuthContext";
import DialogoOrden from "../components/DialogoOrden";
import TablaPedidos from "../components/TablaPedidos";
import TableroPedidos, { type PestanaTablero } from "../components/TableroPedidos";
import { BotonVista, useVista } from "../components/SelectorVista";
import SnackBar from "../components/SnackBar";
import { Paginador } from "../components/Paginador";
import { useTablaServidor } from "../hooks/useTablaServidor";
import { listarCocinaTabla } from "../services/ordenesService";

const INTERVALO_ACTUALIZACION_MS = 15000;

const PESTANAS: PestanaTablero[] = [
  { clave: "preparacion", titulo: "En preparación", estados: ["EN_PROCESO"], color: "bg-[#b8621b]" },
  { clave: "demorados", titulo: "Demorados", estados: ["DEMORADO"], color: "bg-ketchup" },
];

const cargarTablero = async (busqueda: string) =>
  (await listarCocinaTabla({ busqueda, pagina: 0, tamanio: 100, ordenarPor: null, direccion: null })).contenido;

// Página Cocina (enunciado, historia #7, figura 36): tabla de los pedidos en proceso y demorados,
// con búsqueda, paginado y orden por columna; el diálogo de cada uno permite pasarlo a Demorado
// o Listo y muestra sus productos.
export const Cocina = () => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const tabla = useTablaServidor(listarCocinaTabla);
  const [abierta, setAbierta] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [vista, setVista] = useVista("cocina");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const intervalo = setInterval(tabla.recargar, INTERVALO_ACTUALIZACION_MS);
    return () => clearInterval(intervalo);
  }, [tabla.recargar]);

  const cerrarMensaje = useCallback(() => setMensaje(null), []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-carbon text-white border-b border-white/10 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="leading-none">
            <Logo tono="oscuro" tamanio="sm" />
            <span className="sr-only"> · Cocina</span>
          </h1>
          <span className="rounded-full bg-mostaza px-2.5 py-1 text-xs font-semibold text-carbon">Cocina</span>
          {usuario && <p className="hidden sm:block text-sm text-white/70">Hola, {usuario.nombre}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/semielaborados")}
            className="cursor-pointer text-sm bg-mostaza text-carbon font-semibold rounded-full px-4 py-1.5 hover:bg-amber-300 transition-colors"
          >
            Semielaborados
          </button>
          <button
            onClick={() => navigate("/mi-perfil")}
            className="cursor-pointer text-sm text-white/85 border border-white/20 rounded-full px-4 py-1.5 hover:border-mostaza hover:text-mostaza transition-colors"
          >
            Mi perfil
          </button>
          <button
            onClick={() => {
              logout("/loginemail");
              navigate("/loginemail");
            }}
            className="cursor-pointer text-sm text-white/85 border border-white/20 rounded-full px-4 py-1.5 hover:border-mostaza hover:text-mostaza transition-colors"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl text-gray-700">
            <GiForkKnifeSpoon aria-hidden="true" /> Cocina
          </h2>
          <BotonVista vista={vista} onCambiar={setVista} />
        </div>
        {vista === "tablero" ? (
          <TableroPedidos pestanas={PESTANAS} cargar={cargarTablero} onVer={setAbierta} onMensaje={setMensaje} version={version} />
        ) : (
        <section className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-200">
            <h2 className="flex items-center gap-2 text-xl text-gray-700">
              <GiForkKnifeSpoon aria-hidden="true" /> Cocina
            </h2>
            <div className="flex items-center border border-gray-300 rounded-full px-3 focus-within:border-amber-700">
              <input
                type="search"
                value={tabla.busqueda}
                onChange={(e) => tabla.setBusqueda(e.target.value)}
                placeholder="Buscar orden..."
                aria-label="Buscar por número de orden o cliente"
                className="py-2 text-sm outline-none bg-transparent"
              />
              <FiSearch className="text-gray-500" aria-hidden="true" />
            </div>
          </div>

          {tabla.error && <p className="text-sm text-red-600 px-6 py-3">{tabla.error}</p>}
          {tabla.cargando && !tabla.datos ? (
            <p className="text-sm text-gray-500 px-6 py-6">Cargando...</p>
          ) : tabla.datos && tabla.datos.contenido.length === 0 ? (
            <p className="text-sm text-gray-500 px-6 py-6">
              {tabla.busqueda ? "No hay pedidos que coincidan con la búsqueda." : "No hay pedidos en cocina por ahora."}
            </p>
          ) : (
            tabla.datos && (
              <TablaPedidos
                filas={tabla.datos.contenido}
                modo="cocina"
                ordenarPor={tabla.ordenarPor}
                direccion={tabla.direccion}
                alClickearColumna={tabla.alClickearColumna}
                onVer={setAbierta}
              />
            )
          )}
          {tabla.datos && (
            <div className="px-6 py-3 border-t border-gray-200">
              <Paginador
                pagina={tabla.datos.pagina}
                totalPaginas={tabla.datos.totalPaginas}
                totalElementos={tabla.datos.totalElementos}
                tamanio={tabla.datos.tamanio}
                onCambiarPagina={tabla.setPagina}
              />
            </div>
          )}
        </section>
        )}
      </div>

      {abierta !== null && (
        <DialogoOrden
          idPedido={abierta}
          modo="cocina"
          onClose={() => setAbierta(null)}
          onActualizado={(m) => {
            setMensaje(m);
            tabla.recargar();
            setVersion((v) => v + 1);
            // Al pasar a Listo sale de cocina: se cierra el diálogo.
            setAbierta(null);
          }}
        />
      )}

      <SnackBar mensaje={mensaje} onCerrar={cerrarMensaje} />
    </div>
  );
};

export default Cocina;
