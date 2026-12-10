import { useCallback, useEffect, useMemo, useState } from "react";
import { FiArrowRight, FiCheck, FiClock, FiSearch } from "react-icons/fi";
import { mensajeDeError } from "../api/client";
import type { PedidoFila } from "../services/ordenesService";
import { cambiarEstadoPedido, confirmarCobroEfectivo, type EstadoPedidoApi } from "../services/pedidoService";
import { nombreFormaPago } from "../utils/formaPago";

// Vista tablero de las pantallas de empleados (Órdenes y Cocina): una pestaña de color por estado
// y una tarjeta por orden con sus productos, cobro, entrega y el botón de la acción siguiente.
// Las acciones posibles las decide el backend por rol (estadosPermitidos); lo que necesita más
// datos (rechazar con motivo, verificar un pago online) se hace desde el diálogo de la orden.

export interface PestanaTablero {
  clave: string;
  titulo: string;
  estados: EstadoPedidoApi[];
  // Clases de fondo de la pestaña (activa e inactiva usan el mismo color).
  color: string;
}

interface Props {
  pestanas: PestanaTablero[];
  // Trae las órdenes de todas las pestañas (cada tarjeta va a la pestaña de su estado).
  cargar: (busqueda: string) => Promise<PedidoFila[]>;
  onVer: (idPedido: number) => void;
  onMensaje: (mensaje: string) => void;
  // Cambia cuando otra parte de la pantalla modificó una orden (p. ej. el diálogo): recarga.
  version: number;
  intervaloMs?: number;
}

const TERMINADOS: EstadoPedidoApi[] = ["ENTREGADO", "CANCELADO"];

const pesos = (n: number) => `$${Number(n).toLocaleString("es-AR")}`;

// Minutos que faltan para la hora estimada (negativo = atrasado).
function minutosRestantes(fila: PedidoFila): number | null {
  if (!fila.horaEstimadaFinalizacion || !fila.fechaPedido) return null;
  const objetivo = new Date(`${fila.fechaPedido}T${fila.horaEstimadaFinalizacion}`);
  if (Number.isNaN(objetivo.getTime())) return null;
  return Math.round((objetivo.getTime() - Date.now()) / 60000);
}

const TableroPedidos = ({ pestanas, cargar, onVer, onMensaje, version, intervaloMs = 15000 }: Props) => {
  const [activa, setActiva] = useState(pestanas[0].clave);
  const [filas, setFilas] = useState<PedidoFila[] | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<number | null>(null);
  const [, setReloj] = useState(0);

  const recargar = useCallback(() => {
    cargar(busqueda.trim())
      .then((f) => {
        setFilas(f);
        setError(null);
      })
      .catch((e) => setError(mensajeDeError(e)));
  }, [cargar, busqueda]);

  // Búsqueda con una pequeña espera, refresco periódico y reloj de los minutos restantes.
  useEffect(() => {
    const t = setTimeout(recargar, 300);
    return () => clearTimeout(t);
  }, [recargar, version]);
  useEffect(() => {
    const i = setInterval(recargar, intervaloMs);
    const r = setInterval(() => setReloj((n) => n + 1), 30000);
    return () => {
      clearInterval(i);
      clearInterval(r);
    };
  }, [recargar, intervaloMs]);

  const porPestana = useMemo(() => {
    const mapa: Record<string, PedidoFila[]> = {};
    for (const p of pestanas) {
      const terminada = p.estados.every((e) => TERMINADOS.includes(e));
      mapa[p.clave] = (filas ?? [])
        .filter((f) => p.estados.includes(f.estado))
        .sort((a, b) => {
          const ka = `${a.fechaPedido}T${a.horaEstimadaFinalizacion ?? ""}`;
          const kb = `${b.fechaPedido}T${b.horaEstimadaFinalizacion ?? ""}`;
          // Las abiertas, la más urgente primero; las terminadas, la más reciente primero.
          return terminada ? kb.localeCompare(ka) || b.id - a.id : ka.localeCompare(kb) || a.id - b.id;
        });
    }
    return mapa;
  }, [filas, pestanas]);

  const actual = pestanas.find((p) => p.clave === activa) ?? pestanas[0];
  const lista = porPestana[actual.clave] ?? [];

  const ejecutar = async (fila: PedidoFila, accion: () => Promise<unknown>, mensaje: string) => {
    setOcupado(fila.id);
    try {
      await accion();
      onMensaje(mensaje);
      recargar();
    } catch (e) {
      setError(`Orden #${fila.id}: ${mensajeDeError(e)}`);
    } finally {
      setOcupado(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-3">
        <div role="tablist" aria-label="Órdenes por estado" className="flex flex-1 gap-1 overflow-x-auto">
          {pestanas.map((p) => {
            const seleccionada = p.clave === actual.clave;
            return (
              <button
                key={p.clave}
                type="button"
                role="tab"
                aria-selected={seleccionada}
                onClick={() => setActiva(p.clave)}
                className={`${p.color} flex-1 min-w-[7.5rem] whitespace-nowrap rounded-t-lg px-3 text-xs font-bold uppercase tracking-wide text-white transition-all cursor-pointer ${
                  seleccionada ? "py-3 shadow-md" : "py-2 opacity-75 hover:opacity-100"
                }`}
              >
                {p.titulo}
                <span className="ml-1.5 rounded-full bg-white/25 px-1.5 py-0.5 tabular-nums">{porPestana[p.clave]?.length ?? 0}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center border border-gray-300 bg-white rounded-full px-3 focus-within:border-amber-700 sm:mb-1">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar orden o cliente..."
            aria-label="Buscar por número de orden o cliente"
            className="py-2 text-sm outline-none bg-transparent"
          />
          <FiSearch className="text-gray-500" aria-hidden="true" />
        </div>
      </div>
      <div className={`h-1 rounded-full ${actual.color} mb-4`} aria-hidden="true" />

      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3 mb-3">
          {error}
        </p>
      )}

      {filas === null && !error ? (
        <p className="text-sm text-gray-500 py-6">Cargando...</p>
      ) : lista.length === 0 ? (
        <p className="text-sm text-gray-500 bg-white border border-gray-200 rounded-xl px-6 py-8 text-center">
          {busqueda.trim() ? "No hay órdenes que coincidan con la búsqueda." : `No hay órdenes en "${actual.titulo}".`}
        </p>
      ) : (
        <ul className="space-y-3">
          {lista.map((fila) => (
            <TarjetaOrden
              key={fila.id}
              fila={fila}
              ocupado={ocupado === fila.id}
              onVer={() => onVer(fila.id)}
              onEstado={(estado, mensaje) => ejecutar(fila, () => cambiarEstadoPedido(fila.id, estado), mensaje)}
              onCobrar={() => ejecutar(fila, () => confirmarCobroEfectivo(fila.id), `Cobro de la orden #${fila.id} confirmado`)}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

const BOTON_PRINCIPAL =
  "inline-flex items-center gap-1.5 rounded-full border-2 border-carbon bg-mostaza px-4 py-1.5 text-sm font-bold text-carbon hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
const BOTON_SECUNDARIO =
  "rounded-full border border-gray-400 px-3 py-1.5 text-sm text-gray-700 hover:border-carbon hover:text-carbon disabled:opacity-50 cursor-pointer";

const TarjetaOrden = ({
  fila,
  ocupado,
  onVer,
  onEstado,
  onCobrar,
}: {
  fila: PedidoFila;
  ocupado: boolean;
  onVer: () => void;
  onEstado: (estado: EstadoPedidoApi, mensaje: string) => void;
  onCobrar: () => void;
}) => {
  const permitidos = fila.estadosPermitidos ?? [];
  const terminada = TERMINADOS.includes(fila.estado);
  const minutos = terminada ? null : minutosRestantes(fila);
  const online = fila.formaPago !== "EFECTIVO";
  const pagado = fila.estadoPago === "PAGADO";
  const faltaCobrarEfectivo = !online && !pagado;

  let principal: React.ReactNode = null;
  if (permitidos.includes("EN_PROCESO")) {
    const bloqueado = online && !pagado;
    principal = (
      <button
        type="button"
        disabled={ocupado || bloqueado}
        title={bloqueado ? "El pago online todavía no está confirmado: verificalo desde Ver detalle" : undefined}
        onClick={() => onEstado("EN_PROCESO", `Orden #${fila.id} enviada a cocina`)}
        className={BOTON_PRINCIPAL}
      >
        <FiArrowRight aria-hidden="true" /> A cocina
      </button>
    );
  } else if (permitidos.includes("PREPARADO")) {
    principal = (
      <button type="button" disabled={ocupado} onClick={() => onEstado("PREPARADO", `Orden #${fila.id} lista`)} className={BOTON_PRINCIPAL}>
        <FiCheck aria-hidden="true" /> Listo
      </button>
    );
  } else if (permitidos.includes("ENTREGADO")) {
    principal = faltaCobrarEfectivo ? (
      <button type="button" disabled={ocupado} onClick={onCobrar} className={BOTON_PRINCIPAL}>
        Cobrar {pesos(fila.total)}
      </button>
    ) : (
      <button type="button" disabled={ocupado} onClick={() => onEstado("ENTREGADO", `Orden #${fila.id} entregada`)} className={BOTON_PRINCIPAL}>
        <FiCheck aria-hidden="true" /> Entregar
      </button>
    );
  }

  return (
    <li className="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4 grid gap-4 md:grid-cols-[10rem_minmax(0,1fr)_13rem_auto] md:items-center">
      <div>
        <p className="text-xl font-bold text-carbon">ORDEN #{fila.id}</p>
        {minutos !== null ? (
          <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold ${minutos < 0 ? "text-ketchup" : "text-gray-700"}`}>
            <FiClock aria-hidden="true" />
            {minutos < 0 ? `Atrasada ${-minutos} min` : `${minutos} min`}
          </p>
        ) : (
          <p className="mt-1 text-sm text-gray-500">{fila.fechaPedido.split("-").reverse().join("/")}</p>
        )}
        {fila.cliente && <p className="mt-1 text-xs text-gray-500 truncate">{fila.cliente}</p>}
      </div>

      <ul className="max-h-32 overflow-y-auto space-y-1.5 pr-1" aria-label={`Productos de la orden ${fila.id}`}>
        {(fila.productos ?? []).map((p, i) => (
          <li key={i} className="rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-800">
            {p}
          </li>
        ))}
        {fila.aclaraciones && (
          <li className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
            <span className="font-semibold">Aclaración:</span> {fila.aclaraciones}
          </li>
        )}
      </ul>

      <dl className="text-sm space-y-1">
        <div className="flex gap-2">
          <dt className="text-gray-500">Total:</dt>
          <dd className="font-semibold tabular-nums">{pesos(fila.total)}</dd>
        </div>
        <div className="flex gap-2 items-center">
          <dt className="text-gray-500">Pago:</dt>
          <dd>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                pagado ? "bg-green-100 text-green-800" : fila.estadoPago === "REINTEGRADO" ? "bg-gray-200 text-gray-700" : "bg-amber-100 text-amber-900"
              }`}
            >
              {pagado ? "Pagado" : fila.estadoPago === "REINTEGRADO" ? "Devuelto" : "A cobrar"}
            </span>{" "}
            <span className="text-xs text-gray-500">{nombreFormaPago(fila.formaPago)}</span>
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-gray-500">Entrega:</dt>
          <dd>{fila.tipoEnvio === "DELIVERY" ? "Delivery" : "Retiro en el local"}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap md:flex-col md:items-end gap-2">
        {principal}
        {permitidos.includes("DEMORADO") && (
          <button type="button" disabled={ocupado} onClick={() => onEstado("DEMORADO", `Orden #${fila.id} demorada 10 minutos`)} className={BOTON_SECUNDARIO}>
            Demorar +10 min
          </button>
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onVer} className={BOTON_SECUNDARIO}>
            Ver detalle
          </button>
          {permitidos.includes("CANCELADO") && (
            <button
              type="button"
              onClick={onVer}
              title="Se pide el motivo en el detalle de la orden"
              className="rounded-full border border-ketchup px-3 py-1.5 text-sm font-semibold text-ketchup hover:bg-red-50 cursor-pointer"
            >
              Rechazar
            </button>
          )}
        </div>
      </div>
    </li>
  );
};

export default TableroPedidos;
