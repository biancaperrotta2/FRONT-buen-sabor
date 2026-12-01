import { useEffect, useMemo, useState } from "react";
import { MdOutlineReceiptLong, MdPersonOutline } from "react-icons/md";
import { Modal } from "./Modal";
import Paginador from "./Paginador";
import DialogoFactura from "./DialogoFactura";
import type { Cliente } from "../services/clienteService";
import type { EstadoPedidoApi } from "../services/pedidoService";

export const ESTADO_PEDIDO_LABEL: Record<EstadoPedidoApi, string> = {
  PENDIENTE: "Pendiente",
  EN_PROCESO: "En preparación",
  DEMORADO: "Demorado",
  PREPARADO: "Listo",
  EN_CAMINO: "En camino",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

export const ESTADO_PEDIDO_COLOR: Record<EstadoPedidoApi, string> = {
  PENDIENTE: "bg-gray-200 text-gray-800",
  EN_PROCESO: "bg-blue-100 text-blue-800",
  DEMORADO: "bg-yellow-100 text-yellow-800",
  PREPARADO: "bg-purple-100 text-purple-800",
  EN_CAMINO: "bg-indigo-100 text-indigo-800",
  ENTREGADO: "bg-green-100 text-green-800",
  CANCELADO: "bg-red-100 text-red-800",
};

const POR_PAGINA = 5;

// fechaPedido viene como "2026-11-04" (o con hora "2026-11-04T19:30:00"): los primeros 10
// caracteres alcanzan para comparar con los <input type="date">, que usan el mismo formato.
const soloFecha = (f: string) => f.slice(0, 10);
const formatearFecha = (f: string) => {
  const [anio, mes, dia] = soloFecha(f).split("-");
  return `${dia}/${mes}/${anio}`;
};
const pesos = (n: number) => `$${n.toLocaleString("es-AR")}`;

// Diálogo Cliente (historia #12, figura 41): datos del cliente y sus órdenes, filtrables por un
// rango de fechas (vacío = todo el historial). "Ver factura" abre la factura en otro diálogo.
export const DialogoCliente = ({ cliente, onClose }: { cliente: Cliente; onClose: () => void }) => {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [pagina, setPagina] = useState(0);
  const [facturaAbierta, setFacturaAbierta] = useState<{ idFactura: number; idPedido: number } | null>(null);

  const rangoInvalido = desde !== "" && hasta !== "" && desde > hasta;

  const ordenes = useMemo(() => {
    if (rangoInvalido) return [];
    return cliente.pedidos
      .filter((p) => (!desde || soloFecha(p.fechaPedido) >= desde) && (!hasta || soloFecha(p.fechaPedido) <= hasta))
      .sort((a, b) => (a.fechaPedido < b.fechaPedido ? 1 : a.fechaPedido > b.fechaPedido ? -1 : b.id - a.id));
  }, [cliente.pedidos, desde, hasta, rangoInvalido]);

  // Al cambiar el filtro se vuelve a la primera página (la actual puede no existir más).
  useEffect(() => setPagina(0), [desde, hasta]);

  const totalPaginas = Math.max(1, Math.ceil(ordenes.length / POR_PAGINA));
  const visibles = ordenes.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const totalEntregado = ordenes.filter((p) => p.estadoPedido === "ENTREGADO").reduce((s, p) => s + (p.total ?? 0), 0);

  return (
    <>
      <Modal isOpen onClose={onClose} titulo={`${cliente.nombre} ${cliente.apellido}`} className="max-w-3xl">
        <div className="space-y-6 text-left">
          <section>
            <h3 className="flex items-center gap-1.5 text-gray-700 font-medium mb-2">
              <MdPersonOutline className="text-xl" /> Cliente
            </h3>
            <div className="overflow-x-auto border rounded-lg">
              <table className="min-w-full text-sm">
                <thead className="text-gray-500">
                  <tr className="border-b">
                    <th className="text-left font-normal px-4 py-2">Nombre</th>
                    <th className="text-left font-normal px-4 py-2">Email</th>
                    <th className="text-left font-normal px-4 py-2">Teléfono</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-2">
                      {cliente.nombre} {cliente.apellido}
                    </td>
                    <td className="px-4 py-2 break-all">{cliente.email}</td>
                    <td className="px-4 py-2">{cliente.telefono}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-2">
              <h3 className="flex items-center gap-1.5 text-gray-700 font-medium">
                <MdOutlineReceiptLong className="text-xl" /> Órdenes por periodo
              </h3>
              <div className="flex flex-wrap items-end gap-2 text-sm">
                <label className="flex flex-col text-xs text-gray-500">
                  Desde
                  <input
                    type="date"
                    value={desde}
                    max={hasta || undefined}
                    onChange={(e) => setDesde(e.target.value)}
                    className="border rounded-md px-2 py-1 text-sm text-gray-800"
                  />
                </label>
                <label className="flex flex-col text-xs text-gray-500">
                  Hasta
                  <input
                    type="date"
                    value={hasta}
                    min={desde || undefined}
                    onChange={(e) => setHasta(e.target.value)}
                    className="border rounded-md px-2 py-1 text-sm text-gray-800"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setDesde("");
                    setHasta("");
                  }}
                  disabled={!desde && !hasta}
                  className="border border-gray-400 rounded-md px-3 py-1 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Limpiar
                </button>
              </div>
            </div>

            {rangoInvalido && (
              <p role="alert" className="text-xs text-red-600 mb-2">
                La fecha "Desde" no puede ser posterior a "Hasta".
              </p>
            )}

            <div className="border rounded-lg overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="text-gray-500">
                  <tr className="border-b">
                    <th className="text-left font-normal px-4 py-2">Orden</th>
                    <th className="text-left font-normal px-4 py-2">Fecha</th>
                    <th className="text-right font-normal px-4 py-2">Total</th>
                    <th className="text-center font-normal px-4 py-2">Envío</th>
                    <th className="text-center font-normal px-4 py-2">Estado</th>
                    <th className="text-center font-normal px-4 py-2">Factura</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                        {cliente.pedidos.length === 0
                          ? "Este cliente todavía no hizo ninguna orden."
                          : "No hay órdenes en ese rango de fechas."}
                      </td>
                    </tr>
                  )}
                  {visibles.map((p) => (
                    <tr key={p.id} className="border-b last:border-b-0">
                      <td className="px-4 py-2">#{p.id}</td>
                      <td className="px-4 py-2">{formatearFecha(p.fechaPedido)}</td>
                      <td className="px-4 py-2 text-right">{pesos(p.total)}</td>
                      <td className="px-4 py-2 text-center">
                        <span className="text-xs border border-gray-400 rounded-full px-2 py-0.5">
                          {p.tipoEnvio === "DELIVERY" ? "Domicilio" : "Retiro en local"}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-center">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ESTADO_PEDIDO_COLOR[p.estadoPedido]}`}>
                          {ESTADO_PEDIDO_LABEL[p.estadoPedido]}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-center">
                        {p.idFactura ? (
                          <button
                            type="button"
                            onClick={() => setFacturaAbierta({ idFactura: p.idFactura!, idPedido: p.id })}
                            className="text-xs border border-gray-500 rounded-full px-3 py-0.5 hover:bg-gray-100"
                          >
                            Ver factura
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400" title="Todavía no tiene factura">
                            Sin factura
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Paginador
                pagina={pagina}
                totalPaginas={totalPaginas}
                totalElementos={ordenes.length}
                tamanio={POR_PAGINA}
                onCambiarPagina={setPagina}
              />
            </div>
            {ordenes.length > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                {ordenes.length} {ordenes.length === 1 ? "orden" : "órdenes"} en el periodo · Total entregado: {pesos(totalEntregado)}
              </p>
            )}
          </section>
        </div>
      </Modal>
      {facturaAbierta && (
        <DialogoFactura
          idFactura={facturaAbierta.idFactura}
          titulo={`Factura de la orden #${facturaAbierta.idPedido}`}
          onClose={() => setFacturaAbierta(null)}
        />
      )}
    </>
  );
};

export default DialogoCliente;
