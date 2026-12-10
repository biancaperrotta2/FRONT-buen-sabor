import { useCallback, useEffect, useState, type ReactNode } from "react";
import Logo from "../components/Logo";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import {
  confirmarCobroEfectivo,
  marcarEntregado,
  misEntregas,
  pedidosDisponiblesEnvio,
  tomarPedido,
  type PedidoEntrega,
} from "../services/pedidoService";
import { useTablaLocal } from "../hooks/useTablaLocal";
import EncabezadoOrdenable from "../components/EncabezadoOrdenable";
import Paginador from "../components/Paginador";
import SnackBar from "../components/SnackBar";
import DialogoEntrega, { textoCobro } from "../components/DialogoEntrega";
import { BotonVista, useVista } from "../components/SelectorVista";
import { FiClock, FiMapPin } from "react-icons/fi";

const INTERVALO_ACTUALIZACION_MS = 15000;

// Búsqueda: número de orden, dirección, aclaración o cliente. Orden por columna.
const coincide = (p: PedidoEntrega, q: string) =>
  String(p.id).includes(q) ||
  p.domicilioSnapshot.toLowerCase().includes(q) ||
  (p.aclaracionDomicilio ?? "").toLowerCase().includes(q) ||
  (p.nombreCliente ?? "").toLowerCase().includes(q);
const VALOR_ORDEN: Record<string, (p: PedidoEntrega) => string | number> = {
  id: (p) => p.id,
  direccion: (p) => p.domicilioSnapshot,
  hora: (p) => p.horaEstimadaFinalizacion,
  cobro: (p) => (p.formaPago === "EFECTIVO" && p.estadoPago !== "PAGADO" ? p.total : 0),
};

// Tabla de entregas (figura 31): Orden, Dirección, Hora de entrega, Cobro y Acciones, con
// "Buscar...", orden de 3 estados por columna y paginado.
const TablaEntregas = ({
  titulo,
  filas,
  cargando,
  vacio,
  acciones,
}: {
  titulo: string;
  filas: PedidoEntrega[];
  cargando: boolean;
  vacio: string;
  acciones: (p: PedidoEntrega) => ReactNode;
}) => {
  const t = useTablaLocal(filas, { coincide, valorOrden: VALOR_ORDEN, tamanio: 8 });
  const encabezado = (campo: string, etiqueta: string) => (
    <EncabezadoOrdenable campo={campo} etiqueta={etiqueta} ordenarPor={t.ordenarPor} direccion={t.direccion} onClick={t.alClickearColumna} />
  );

  return (
    <section className="rounded-lg shadow bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b">
        <h2 className="text-lg font-semibold">
          {titulo} <span className="text-sm font-normal text-gray-500">({filas.length})</span>
        </h2>
        <input
          type="search"
          placeholder="Buscar..."
          aria-label={`Buscar en ${titulo}`}
          value={t.busqueda}
          onChange={(e) => t.setBusqueda(e.target.value)}
          className="w-full sm:w-64 border rounded-md px-3 py-1.5 text-sm"
        />
      </div>
      {/* En el celular, una tarjeta por orden (la tabla obligaría a deslizar para llegar a los botones). */}
      <ul className="sm:hidden divide-y">
        {t.visibles.length === 0 ? (
          <li className="px-4 py-6 text-center text-sm text-gray-500">
            {cargando && filas.length === 0 ? "Cargando..." : filas.length === 0 ? vacio : "No hay órdenes que coincidan con la búsqueda."}
          </li>
        ) : (
          t.visibles.map((p) => (
            <li key={p.id} className="px-4 py-3 text-sm">
              <div className="flex justify-between font-medium">
                <span>Orden #{p.id}</span>
                <span>{p.horaEstimadaFinalizacion.slice(0, 5)} hs</span>
              </div>
              <p>{p.domicilioSnapshot}</p>
              {p.aclaracionDomicilio && <p className="text-xs text-gray-500">{p.aclaracionDomicilio}</p>}
              <p className={`mb-2 ${p.formaPago === "EFECTIVO" && p.estadoPago !== "PAGADO" ? "text-amber-800 font-medium" : "text-gray-600"}`}>
                {textoCobro(p)}
              </p>
              <div className="flex flex-wrap gap-2">{acciones(p)}</div>
            </li>
          ))
        )}
      </ul>
      <div className="hidden sm:block overflow-x-auto">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              {encabezado("id", "Orden")}
              {encabezado("direccion", "Dirección")}
              {encabezado("hora", "Hora de entrega")}
              {encabezado("cobro", "Cobro")}
              <th className="px-6 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando && filas.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-6 text-center text-gray-500">
                  Cargando...
                </td>
              </tr>
            ) : t.visibles.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-6 text-center text-gray-500">
                  {filas.length === 0 ? vacio : "No hay órdenes que coincidan con la búsqueda."}
                </td>
              </tr>
            ) : (
              t.visibles.map((p) => (
                <tr key={p.id} className="border-b last:border-b-0">
                  <td className="px-6 py-3 font-medium">#{p.id}</td>
                  <td className="px-6 py-3">
                    {p.domicilioSnapshot}
                    {p.aclaracionDomicilio && <span className="block text-xs text-gray-500">{p.aclaracionDomicilio}</span>}
                  </td>
                  <td className="px-6 py-3">{p.horaEstimadaFinalizacion.slice(0, 5)}</td>
                  <td
                    className={`px-6 py-3 ${p.formaPago === "EFECTIVO" && p.estadoPago !== "PAGADO" ? "text-amber-800 font-medium" : "text-gray-600"}`}
                  >
                    {textoCobro(p)}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex flex-wrap gap-2">{acciones(p)}</div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Paginador
        pagina={t.pagina}
        totalPaginas={t.totalPaginas}
        totalElementos={t.totalElementos}
        tamanio={t.tamanio}
        onCambiarPagina={t.setPagina}
      />
    </section>
  );
};

// Vista tablero de Entregas: pestañas de color ("Mis entregas" y "Para tomar") con una tarjeta por
// orden: dirección, productos, cobro y las mismas acciones que la tabla.
const TableroEntregas = ({
  pestanas,
  acciones,
}: {
  pestanas: { clave: string; titulo: string; color: string; filas: PedidoEntrega[]; vacio: string }[];
  acciones: (clave: string, p: PedidoEntrega) => ReactNode;
}) => {
  const [activa, setActiva] = useState(pestanas[0].clave);
  const [busqueda, setBusqueda] = useState("");
  const actual = pestanas.find((p) => p.clave === activa) ?? pestanas[0];
  const q = busqueda.trim().toLowerCase();
  const lista = (q ? actual.filas.filter((p) => coincide(p, q)) : actual.filas)
    .slice()
    .sort((a, b) => a.horaEstimadaFinalizacion.localeCompare(b.horaEstimadaFinalizacion));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-3">
        <div role="tablist" aria-label="Entregas" className="flex flex-1 gap-1">
          {pestanas.map((p) => {
            const sel = p.clave === actual.clave;
            return (
              <button
                key={p.clave}
                type="button"
                role="tab"
                aria-selected={sel}
                onClick={() => setActiva(p.clave)}
                className={`${p.color} flex-1 whitespace-nowrap rounded-t-lg px-3 text-xs font-bold uppercase tracking-wide text-white cursor-pointer ${sel ? "py-3 shadow-md" : "py-2 opacity-75 hover:opacity-100"}`}
              >
                {p.titulo}
                <span className="ml-1.5 rounded-full bg-white/25 px-1.5 py-0.5 tabular-nums">{p.filas.length}</span>
              </button>
            );
          })}
        </div>
        <input
          type="search"
          placeholder="Buscar..."
          aria-label="Buscar por orden, dirección o cliente"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full sm:w-64 border border-gray-300 bg-white rounded-full px-4 py-2 text-sm sm:mb-1"
        />
      </div>
      <div className={`h-1 rounded-full ${actual.color} mb-4`} aria-hidden="true" />
      {lista.length === 0 ? (
        <p className="text-sm text-gray-500 bg-white border border-gray-200 rounded-xl px-6 py-8 text-center">
          {q ? "No hay órdenes que coincidan con la búsqueda." : actual.vacio}
        </p>
      ) : (
        <ul className="space-y-3">
          {lista.map((p) => {
            const aCobrar = p.formaPago === "EFECTIVO" && p.estadoPago !== "PAGADO";
            return (
              <li key={p.id} className="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4 grid gap-4 md:grid-cols-[10rem_minmax(0,1fr)_13rem_auto] md:items-center">
                <div>
                  <p className="text-xl font-bold text-carbon">ORDEN #{p.id}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                    <FiClock aria-hidden="true" /> {p.horaEstimadaFinalizacion.slice(0, 5)} hs
                  </p>
                  {p.nombreCliente && <p className="mt-1 text-xs text-gray-500 truncate">{p.nombreCliente}</p>}
                </div>
                <div className="space-y-2 min-w-0">
                  <p className="flex items-start gap-1.5 text-sm font-medium text-gray-800">
                    <FiMapPin className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      {p.domicilioSnapshot}
                      {p.aclaracionDomicilio && <span className="block text-xs font-normal text-gray-500">{p.aclaracionDomicilio}</span>}
                    </span>
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {p.items.map((i, n) => (
                      <li key={n} className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-700">
                        {i.cantidad} × {i.nombre}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className={`text-sm ${aCobrar ? "text-amber-800 font-semibold" : "text-gray-600"}`}>{textoCobro(p)}</p>
                <div className="flex flex-wrap md:flex-col md:items-end gap-2">{acciones(actual.clave, p)}</div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

// Página Entregas del repartidor (historia #2, figura 31).
export const Repartidor = () => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();

  const [disponibles, setDisponibles] = useState<PedidoEntrega[]>([]);
  const [entregas, setEntregas] = useState<PedidoEntrega[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [procesando, setProcesando] = useState<number | null>(null);
  const [detalle, setDetalle] = useState<PedidoEntrega | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);
  const [vista, setVista] = useVista("entregas");

  // El admin también entra a esta página, pero "mis entregas" es solo del repartidor.
  const esRepartidor = usuario?.rol === "REPARTIDOR";

  const cargar = useCallback(async () => {
    try {
      const [listaDisponibles, listaEntregas] = await Promise.all([
        pedidosDisponiblesEnvio(),
        esRepartidor ? misEntregas() : Promise.resolve([]),
      ]);
      setDisponibles(listaDisponibles);
      setEntregas(listaEntregas);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No pudimos cargar los pedidos.");
    } finally {
      setCargando(false);
    }
  }, [esRepartidor]);

  useEffect(() => {
    cargar();
    const intervalo = setInterval(cargar, INTERVALO_ACTUALIZACION_MS);
    return () => clearInterval(intervalo);
  }, [cargar]);

  const ejecutar = async (id: number, accion: () => Promise<unknown>, exito: string, falla: string) => {
    setProcesando(id);
    setError(null);
    try {
      await accion();
      setAviso(exito);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : falla);
    } finally {
      await cargar();
      setProcesando(null);
    }
  };

  const botonDetalle = (p: PedidoEntrega) => (
    <button onClick={() => setDetalle(p)} className="border border-gray-500 rounded-md px-3 py-1.5 text-xs font-semibold hover:bg-gray-100">
      Ver detalle
    </button>
  );
  const botonPrincipal = (p: PedidoEntrega, texto: string, onClick: () => void) => (
    <button
      onClick={onClick}
      disabled={procesando === p.id}
      className="bg-mostaza hover:bg-amber-300 text-carbon rounded-md px-3 py-1.5 text-xs font-semibold disabled:opacity-60"
    >
      {procesando === p.id ? "Procesando..." : texto}
    </button>
  );

  const accionesMias = (p: PedidoEntrega) => (
    <>
      {/* Un efectivo se cobra antes de marcarlo entregado (si no, desaparece de la lista sin cobrar). */}
      {p.formaPago === "EFECTIVO" && p.estadoPago !== "PAGADO"
        ? botonPrincipal(p, "Confirmar cobro", () =>
            ejecutar(p.id, () => confirmarCobroEfectivo(p.id), `Se confirmó el cobro de la orden #${p.id}`, "No pudimos confirmar el cobro.")
          )
        : botonPrincipal(p, "Marcar entregado", () =>
            ejecutar(p.id, () => marcarEntregado(p.id), `La orden #${p.id} quedó entregada`, "No pudimos marcar el pedido como entregado.")
          )}
      {botonDetalle(p)}
    </>
  );
  const accionesDisponibles = (p: PedidoEntrega) => (
    <>
      {botonPrincipal(p, "Tomar pedido", () =>
        ejecutar(
          p.id,
          () => tomarPedido(p.id),
          `Tomaste la orden #${p.id}: está en tus entregas en curso`,
          "No pudimos asignarte este pedido. Puede que otro repartidor ya lo haya tomado."
        )
      )}
      {botonDetalle(p)}
    </>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-carbon text-white border-b border-white/10 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="leading-none">
            <Logo tono="oscuro" tamanio="sm" />
            <span className="sr-only"> · Entregas</span>
          </h1>
          <span className="rounded-full bg-mostaza px-2.5 py-1 text-xs font-semibold text-carbon">Entregas</span>
          {usuario && <p className="hidden sm:block text-sm text-white/70">Hola, {usuario.nombre}</p>}
        </div>
        <div className="flex items-center gap-3">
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {error && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-3">{error}</p>}

        <div className="flex justify-end">
          <BotonVista vista={vista} onCambiar={setVista} />
        </div>

        {vista === "tablero" ? (
          <TableroEntregas
            pestanas={[
              ...(esRepartidor
                ? [{ clave: "mias", titulo: "Mis entregas", color: "bg-[#2f5d8a]", filas: entregas, vacio: "No tenés entregas en curso." }]
                : []),
              { clave: "disponibles", titulo: "Para tomar", color: "bg-pepino", filas: disponibles, vacio: "No hay pedidos esperando reparto por ahora." },
            ]}
            acciones={(clave, p) => (clave === "mias" ? accionesMias(p) : accionesDisponibles(p))}
          />
        ) : (
        <>
        {esRepartidor && (
        <TablaEntregas
          titulo="Mis entregas en curso"
          filas={entregas}
          cargando={cargando}
          vacio="No tenés entregas en curso."
          acciones={accionesMias}
        />
        )}

        <TablaEntregas
          titulo="Entregas disponibles"
          filas={disponibles}
          cargando={cargando}
          vacio="No hay pedidos esperando reparto por ahora."
          acciones={accionesDisponibles}
        />
        </>
        )}
      </main>

      {detalle && <DialogoEntrega pedido={detalle} onClose={() => setDetalle(null)} />}
      <SnackBar mensaje={aviso} onCerrar={cerrarAviso} />
    </div>
  );
};

export default Repartidor;
