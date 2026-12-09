import { useEffect, useState } from "react";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import { FiClock, FiFileText, FiShoppingCart } from "react-icons/fi";
import Header from "../components/Header";
import { Modal } from "../components/Modal";
import { ApiError, apiFetchJson } from "../api/client";
import {
  crearPreferenciaPago,
  misPedidos,
  verificarPagoMercadoPago,
  type EstadoPagoApi,
  type EstadoPedidoApi,
  type PedidoResumen,
} from "../services/pedidoService";
import { abrirFacturaPorPedido } from "../services/facturaService";
import MercadoPagoCheckout from "../components/MercadoPagoChechout";
import { listarInsumosVendibles } from "../services/insumoService";
import { listarPromocionesVigentes } from "../services/promocionService";
import { mapearBase } from "../context/ProductosContext";
import { useCarrito } from "../context/CarritoContext";
import { nombreFormaPago } from "../utils/formaPago";
import type { ArticuloManufacturado } from "../classes/ArticuloManufacturadoClass";
import type { ArticuloInsumo } from "../classes/ArticuloInsumoClass";
import type { Promocion } from "../classes/PromocionClass";

type ArticuloMenu = ArticuloManufacturado | ArticuloInsumo | Promocion;

const ESTADO_LABEL: Record<EstadoPedidoApi, string> = {
  PENDIENTE: "Pendiente",
  EN_PROCESO: "En preparación",
  DEMORADO: "Demorado",
  PREPARADO: "Listo",
  EN_CAMINO: "En camino",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

const ESTADO_COLOR: Record<EstadoPedidoApi, string> = {
  PENDIENTE: "bg-gray-200 text-gray-800",
  EN_PROCESO: "bg-blue-100 text-blue-800",
  DEMORADO: "bg-yellow-100 text-yellow-800",
  PREPARADO: "bg-purple-100 text-purple-800",
  EN_CAMINO: "bg-indigo-100 text-indigo-800",
  ENTREGADO: "bg-green-100 text-green-800",
  CANCELADO: "bg-red-100 text-red-800",
};

const ESTADO_PAGO_LABEL: Record<EstadoPagoApi, string> = {
  PENDIENTE: "Pago pendiente",
  PAGADO: "Pagado",
  RECHAZADO: "Pago rechazado",
  REINTEGRADO: "Pago devuelto",
};

// Enunciado, historia #11: "Órdenes pasadas" son las finalizadas o canceladas; el resto, pendientes.
const ESTADOS_PASADOS: EstadoPedidoApi[] = ["ENTREGADO", "CANCELADO"];

type Pestania = "pendientes" | "pasadas";
// Enunciado, historia #11: "Ordenar por" con las mismas formas que el catálogo: por precio, por
// nombre, por tiempo de preparación o predeterminado. Una orden no tiene nombre propio: se usa el
// de su primer producto. El tiempo es la hora estimada de entrega o retiro.
type Orden = "recientes" | "precio-asc" | "precio-desc" | "nombre-asc" | "nombre-desc" | "tiempo-asc" | "tiempo-desc";

const OPCIONES_ORDEN: { valor: Orden; etiqueta: string }[] = [
  { valor: "recientes", etiqueta: "Predeterminado (más recientes)" },
  { valor: "precio-asc", etiqueta: "Precio: menor a mayor" },
  { valor: "precio-desc", etiqueta: "Precio: mayor a menor" },
  { valor: "nombre-asc", etiqueta: "Nombre: A-Z" },
  { valor: "nombre-desc", etiqueta: "Nombre: Z-A" },
  { valor: "tiempo-asc", etiqueta: "Tiempo de preparación: menor" },
  { valor: "tiempo-desc", etiqueta: "Tiempo de preparación: mayor" },
];

const nombreDe = (d: PedidoResumen["detalles"][number]) =>
  d.nombreArticulo ?? d.articuloManufacturado?.denominacion ?? "Producto";
const nombreDeOrden = (p: PedidoResumen) => (p.detalles[0] ? nombreDe(p.detalles[0]) : "");
// Fecha + hora estimada, para que una orden de otro día no se mezcle por la hora sola.
const momentoEstimado = (p: PedidoResumen) => `${p.fechaPedido}T${p.horaEstimadaFinalizacion ?? "00:00:00"}`;

// El id crece con cada pedido; sirve de desempate y de orden predeterminado (más recientes).
const comparar = (orden: Orden) => (a: PedidoResumen, b: PedidoResumen) => {
  let r = 0;
  switch (orden) {
    case "precio-asc":
      r = a.total - b.total;
      break;
    case "precio-desc":
      r = b.total - a.total;
      break;
    case "nombre-asc":
      r = nombreDeOrden(a).localeCompare(nombreDeOrden(b), "es", { sensitivity: "base" });
      break;
    case "nombre-desc":
      r = nombreDeOrden(b).localeCompare(nombreDeOrden(a), "es", { sensitivity: "base" });
      break;
    case "tiempo-asc":
      r = momentoEstimado(a).localeCompare(momentoEstimado(b));
      break;
    case "tiempo-desc":
      r = momentoEstimado(b).localeCompare(momentoEstimado(a));
      break;
  }
  return r !== 0 ? r : b.id - a.id;
};

const formatearFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
};

const formatearHora = (hora: string | null) => (hora ? hora.slice(0, 5) : "—");
const pesos = (monto: number) => `$${monto.toLocaleString("es-AR")}`;

// Como la figura 25: "1 - Empanada de carne, 1 - Papas grandes, 1 - Coca Cola 500ml".
const listarProductos = (pedido: PedidoResumen) =>
  pedido.detalles.map((d) => `${d.cantidad} - ${nombreDe(d)}`).join(", ");

const formaDeEntrega = (pedido: PedidoResumen) =>
  pedido.tipoEnvio === "DELIVERY" ? "Envío a domicilio" : "A retirar en local";

const AvisoRechazo = ({ pedido }: { pedido: PedidoResumen }) =>
  pedido.estadoPedido === "CANCELADO" && pedido.motivoCancelacion ? (
    <p className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-md p-2 mt-2" role="status">
      El local rechazó tu pedido: {pedido.motivoCancelacion}
      {pedido.estadoPago === "REINTEGRADO" && " Te devolvimos el pago."}
      {pedido.reintegroPendiente && " Te vamos a devolver el pago."}
    </p>
  ) : null;

export const MisPedidos = () => {
  const navigate = useNavigate();
  const { productos: enCarrito, reemplazarCarrito, setTipoEntrega, setCarritoAbierto } = useCarrito();
  const [pedidos, setPedidos] = useState<PedidoResumen[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pestania, setPestania] = useState<Pestania>("pendientes");
  const [orden, setOrden] = useState<Orden>("recientes");
  const [detalle, setDetalle] = useState<PedidoResumen | null>(null);
  const [abriendoFactura, setAbriendoFactura] = useState<number | null>(null);
  // Retomar el pago de Mercado Pago si el cliente cerró el diálogo de pago al confirmar la orden.
  const [preferenciaId, setPreferenciaId] = useState<string | null>(null);
  const [preparandoPago, setPreparandoPago] = useState(false);
  const [errorPago, setErrorPago] = useState<string | null>(null);

  useEffect(() => {
    setPreferenciaId(null);
    setErrorPago(null);
  }, [detalle]);

  const handlePagar = async (idPedido: number) => {
    setPreparandoPago(true);
    setErrorPago(null);
    try {
      // Antes de abrir otro pago, se consulta a Mercado Pago: si el cliente ya pagó y el aviso
      // todavía no llegó, la orden se marca pagada y no se le cobra dos veces.
      const verificacion = await verificarPagoMercadoPago(idPedido);
      if (verificacion.estadoPago === "PAGADO") {
        const actualizar = (p: PedidoResumen) => (p.id === idPedido ? { ...p, estadoPago: "PAGADO" as EstadoPagoApi } : p);
        setPedidos((prev) => (prev ? prev.map(actualizar) : prev));
        setDetalle((prev) => (prev ? actualizar(prev) : prev));
        return;
      }
      const preferencia = await crearPreferenciaPago(idPedido);
      setPreferenciaId(preferencia.preferenceId);
    } catch (e) {
      setErrorPago(e instanceof ApiError ? e.message : "No se pudo iniciar el pago. Probá de nuevo.");
    } finally {
      setPreparandoPago(false);
    }
  };

  // "Repetir orden": mientras busca en el menú, el aviso si algo ya no está, y la confirmación
  // si el carrito ya tenía productos.
  const [repitiendo, setRepitiendo] = useState<number | null>(null);
  const [noRepetible, setNoRepetible] = useState<{ pedido: PedidoResumen; faltan: string[] } | null>(null);
  const [aReemplazar, setAReemplazar] = useState<{ pedido: PedidoResumen; items: { item: ArticuloMenu; cantidad: number }[] } | null>(null);

  useEffect(() => {
    misPedidos()
      .then(setPedidos)
      .catch((e) => setError(e instanceof ApiError ? e.message : "No pudimos cargar tus pedidos."));
  }, []);

  const handleVerFactura = async (idPedido: number) => {
    setAbriendoFactura(idPedido);
    try {
      await abrirFacturaPorPedido(idPedido);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No pudimos abrir la factura.");
    } finally {
      setAbriendoFactura(null);
    }
  };

  const cargarEnCarrito = (pedido: PedidoResumen, items: { item: ArticuloMenu; cantidad: number }[]) => {
    reemplazarCarrito(items);
    setTipoEntrega(pedido.tipoEnvio === "DELIVERY" ? "delivery" : "tienda");
    setAReemplazar(null);
    setCarritoAbierto(true);
    navigate("/menupage");
  };

  // Busca cada producto del pedido en el menú de hoy (con su precio y stock actuales). Si alguno
  // ya no se vende o no tiene stock, la orden no se repite (enunciado, criterio 7).
  const handleRepetir = async (pedido: PedidoResumen) => {
    setRepitiendo(pedido.id);
    setError(null);
    try {
      const [platos, insumos, promos] = await Promise.all([
        apiFetchJson<unknown[]>("/articulo-manufacturado").then((lista) => lista.map(mapearBase)),
        listarInsumosVendibles(),
        listarPromocionesVigentes(),
      ]);
      const menu = new Map<number, ArticuloMenu>();
      [...platos, ...insumos, ...promos].forEach((a) => a.id != null && menu.set(a.id, a));

      const items: { item: ArticuloMenu; cantidad: number }[] = [];
      const faltan: string[] = [];
      pedido.detalles.forEach((d) => {
        const articulo = d.idArticulo != null ? menu.get(d.idArticulo) : undefined;
        if (!articulo || articulo.disponible === false) faltan.push(nombreDe(d));
        else items.push({ item: articulo, cantidad: d.cantidad });
      });

      if (faltan.length > 0 || items.length === 0) {
        setNoRepetible({ pedido, faltan: faltan.length > 0 ? faltan : pedido.detalles.map(nombreDe) });
      } else if (enCarrito.length > 0) {
        setAReemplazar({ pedido, items });
      } else {
        cargarEnCarrito(pedido, items);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No pudimos repetir la orden. Intentá de nuevo.");
    } finally {
      setRepitiendo(null);
    }
  };

  const pendientes = (pedidos ?? []).filter((p) => !ESTADOS_PASADOS.includes(p.estadoPedido));
  const pasadas = (pedidos ?? []).filter((p) => ESTADOS_PASADOS.includes(p.estadoPedido));
  const visibles = (pestania === "pendientes" ? pendientes : pasadas).slice().sort(comparar(orden));

  const estiloPestania = (activa: boolean) =>
    `px-4 py-2 text-sm font-semibold border-b-2 transition ${
      activa ? "border-amber-700 text-amber-800" : "border-transparent text-gray-600 hover:text-gray-900"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <div className="pt-32 px-4 sm:px-6 max-w-5xl mx-auto pb-16">
        <h1 className="text-2xl font-bold mb-6">Mis órdenes</h1>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        {pedidos === null && !error && <p className="text-gray-500 text-sm">Cargando...</p>}

        {pedidos !== null && pedidos.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg mb-4">Aún no has hecho ninguna orden</p>
            <button
              onClick={() => navigate("/menupage")}
              className="bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold px-5 py-2 rounded-md"
            >
              Ver catálogo
            </button>
          </div>
        )}

        {pedidos !== null && pedidos.length > 0 && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4 border-b border-gray-200">
              <div role="tablist" aria-label="Mis pedidos" className="flex">
                <button
                  role="tab"
                  aria-selected={pestania === "pendientes"}
                  onClick={() => setPestania("pendientes")}
                  className={estiloPestania(pestania === "pendientes")}
                >
                  Pendientes ({pendientes.length})
                </button>
                <button
                  role="tab"
                  aria-selected={pestania === "pasadas"}
                  onClick={() => setPestania("pasadas")}
                  className={estiloPestania(pestania === "pasadas")}
                >
                  Órdenes pasadas ({pasadas.length})
                </button>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-800 pb-2">
                <span className="font-semibold whitespace-nowrap">Ordenar por</span>
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value as Orden)}
                  className="border border-gray-300 rounded-md px-3 py-2 bg-white"
                >
                  {OPCIONES_ORDEN.map((o) => (
                    <option key={o.valor} value={o.valor}>
                      {o.etiqueta}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {visibles.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">
                  {pestania === "pendientes" ? "No tenés pedidos en curso." : "Todavía no tenés órdenes pasadas."}
                </p>
                <button
                  onClick={() => navigate("/menupage")}
                  className="bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold px-5 py-2 rounded-md"
                >
                  Ver el menú
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibles.map((pedido) => {
                  const entregado = pedido.estadoPedido === "ENTREGADO";
                  return (
                    // Toda la tarjeta abre el detalle (criterio 8); con teclado, Enter o espacio.
                    <div
                      key={pedido.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Ver detalle de la orden #${pedido.id}`}
                      onClick={() => setDetalle(pedido)}
                      onKeyDown={(e) => {
                        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          setDetalle(pedido);
                        }
                      }}
                      className="bg-white rounded-lg shadow-sm border border-gray-300 p-4 cursor-pointer hover:border-amber-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 transition flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold uppercase">Orden #{pedido.id}</p>
                        <span className={`shrink-0 text-xs font-semibold px-2 py-1 rounded-full ${ESTADO_COLOR[pedido.estadoPedido]}`}>
                          {ESTADO_LABEL[pedido.estadoPedido]}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-700 mt-1 flex items-center gap-1">
                        <FiClock aria-hidden="true" /> {formatearHora(pedido.horaEstimadaFinalizacion)} • {formaDeEntrega(pedido)}
                      </p>
                      <p className="text-xs text-gray-500">{formatearFecha(pedido.fechaPedido)}</p>
                      <p className="text-sm text-gray-700 mt-2">{listarProductos(pedido)}</p>
                      <AvisoRechazo pedido={pedido} />

                      <div className="mt-auto pt-3 flex flex-wrap justify-end gap-2">
                        {entregado && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVerFactura(pedido.id);
                            }}
                            disabled={pedido.idFactura === null || abriendoFactura === pedido.id}
                            title={pedido.idFactura === null ? "Factura no disponible todavía" : undefined}
                            className="mr-auto inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full border border-gray-400 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <FiFileText aria-hidden="true" />
                            {abriendoFactura === pedido.id
                              ? "Abriendo..."
                              : pedido.idFactura === null
                                ? "Factura no disponible"
                                : "Ver factura"}
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRepetir(pedido);
                          }}
                          disabled={repitiendo === pedido.id}
                          className="inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full border border-gray-400 text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                        >
                          <FiShoppingCart aria-hidden="true" />
                          {repitiendo === pedido.id ? "Buscando..." : "Repetir orden"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Detalle del pedido (criterio 8, figuras 28 y 29) */}
      <Modal isOpen={detalle !== null} onClose={() => setDetalle(null)} titulo="Detalle de pedido" className="max-w-lg">
        {detalle && (
          <div className="text-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold">
                Orden #{detalle.id} · {formatearFecha(detalle.fechaPedido)}
              </span>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${ESTADO_COLOR[detalle.estadoPedido]}`}>
                {ESTADO_LABEL[detalle.estadoPedido]}
              </span>
            </div>
            <AvisoRechazo pedido={detalle} />

            <div>
              {detalle.detalles.map((d, i) => (
                <div key={i} className="flex justify-between py-0.5">
                  <span>
                    {d.cantidad} x <span className="font-semibold">{nombreDe(d)}</span>
                  </span>
                  <span>{pesos(d.subtotal)}</span>
                </div>
              ))}
              <div className="border-t border-gray-300 mt-2 pt-2 space-y-0.5">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{pesos(detalle.detalles.reduce((t, d) => t + d.subtotal, 0))}</span>
                </div>
                {!!detalle.descuento && (
                  <div className="flex justify-between text-gray-600">
                    <span>Descuento por retiro en tienda</span>
                    <span>-{pesos(detalle.descuento)}</span>
                  </div>
                )}
                {detalle.tipoEnvio === "DELIVERY" && detalle.gastosEnvio != null && (
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span>+{pesos(detalle.gastosEnvio)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold uppercase">
                  <span>Total</span>
                  <span>{pesos(detalle.total)}</span>
                </div>
              </div>
            </div>

            <div>
              <p className="font-semibold text-base mb-1">Detalle de entrega</p>
              <p className="text-gray-700">
                {detalle.tipoEnvio === "DELIVERY" ? `Delivery • ${detalle.domicilioSnapshot}` : "Retiro en tienda"}
              </p>
              <p className="text-gray-700">
                {detalle.tipoEnvio === "DELIVERY"
                  ? `Su pedido llegará aproximadamente a las ${formatearHora(detalle.horaEstimadaFinalizacion)}`
                  : `Su pedido estará listo a las ${formatearHora(detalle.horaEstimadaFinalizacion)}`}
              </p>
              {detalle.aclaraciones && <p className="text-gray-600 mt-1">Aclaraciones: {detalle.aclaraciones}</p>}
            </div>

            <div>
              <p className="font-semibold text-base mb-1">Forma de pago</p>
              <p className="text-gray-700">
                {nombreFormaPago(detalle.formaPago)} · {ESTADO_PAGO_LABEL[detalle.estadoPago]}
              </p>
              {detalle.formaPago === "MERCADO_PAGO" &&
                detalle.estadoPedido === "PENDIENTE" &&
                (detalle.estadoPago === "PENDIENTE" || detalle.estadoPago === "RECHAZADO") && (
                  <div className="mt-3">
                    {preferenciaId ? (
                      <MercadoPagoCheckout preferenceId={preferenciaId} />
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePagar(detalle.id)}
                        disabled={preparandoPago}
                        className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 rounded-md text-sm disabled:opacity-60"
                      >
                        {preparandoPago ? "Preparando el pago..." : "Pagar con Mercado Pago"}
                      </button>
                    )}
                    {errorPago && <p className="text-red-600 text-xs mt-2">{errorPago}</p>}
                  </div>
                )}
            </div>
          </div>
        )}
      </Modal>

      {/* La orden no se puede repetir (criterio 7) */}
      <Modal isOpen={noRepetible !== null} onClose={() => setNoRepetible(null)} titulo="No se puede repetir esta orden">
        {noRepetible && (
          <div className="space-y-4 text-sm">
            <p className="text-gray-700">
              {noRepetible.faltan.length === 1 ? "Este producto ya no está disponible:" : "Estos productos ya no están disponibles:"}
            </p>
            <ul className="list-disc pl-5 text-gray-800">
              {noRepetible.faltan.map((nombre, i) => (
                <li key={i}>{nombre}</li>
              ))}
            </ul>
            <div className="flex gap-2">
              <button
                onClick={() => setNoRepetible(null)}
                className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold py-2 rounded-md"
              >
                Cerrar
              </button>
              <button
                onClick={() => navigate("/menupage")}
                className="flex-1 bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 rounded-md"
              >
                Ver el menú
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* El carrito ya tenía productos */}
      <Modal isOpen={aReemplazar !== null} onClose={() => setAReemplazar(null)} titulo="¿Reemplazar tu carrito?">
        {aReemplazar && (
          <div className="space-y-4 text-sm">
            <p className="text-gray-700">
              Tu carrito ya tiene productos. Si repetís el pedido #{aReemplazar.pedido.id}, se reemplazan por los de esa orden
              (con los precios de hoy).
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setAReemplazar(null)}
                className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold py-2 rounded-md"
              >
                Cancelar
              </button>
              <button
                onClick={() => cargarEnCarrito(aReemplazar.pedido, aReemplazar.items)}
                className="flex-1 bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 rounded-md"
              >
                Reemplazar carrito
              </button>
            </div>
          </div>
        )}
      </Modal>
      {/* Pie de página en todas las páginas del cliente (historia #3.1). */}
      <div className="mt-auto">
        <Footer />
      </div>
    </div>
  );
};

export default MisPedidos;
