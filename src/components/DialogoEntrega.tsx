import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { FiCreditCard, FiList, FiMapPin, FiUser } from "react-icons/fi";
import type { ItemCocina, PedidoEntrega } from "../services/pedidoService";
import { esPagoOnline, nombreFormaPago } from "../utils/formaPago";

const pesos = (n: number) => `$${n.toLocaleString("es-AR")}`;

// Punto marcado por el cliente si lo hay; si no, la dirección escrita.
const consultaMapa = (p: PedidoEntrega) =>
  p.latitud != null && p.longitud != null ? `${p.latitud},${p.longitud}` : `${p.domicilioSnapshot}, Mendoza, Argentina`;

export const textoCobro = (p: PedidoEntrega) =>
  esPagoOnline(p.formaPago)
    ? `Ya pagado con ${nombreFormaPago(p.formaPago)}`
    : p.estadoPago === "PAGADO"
      ? "Efectivo ya cobrado"
      : `Cobrar ${pesos(p.total)} en efectivo`;

const Item = ({ item }: { item: ItemCocina }) => (
  <li className="py-1">
    <span className="font-medium">{item.cantidad} ×</span> {item.nombre}
    {item.incluye.length > 0 && (
      <ul className="ml-5 text-gray-500 text-xs list-disc">
        {item.incluye.map((sub, i) => (
          <li key={i}>
            {sub.cantidad} × {sub.nombre}
          </li>
        ))}
      </ul>
    )}
  </li>
);

const Seccion = ({ icono, titulo, children }: { icono: React.ReactNode; titulo: string; children: React.ReactNode }) => (
  <section className="mb-5">
    <h3 className="flex items-center gap-2 text-gray-700 font-medium mb-2">
      {icono} {titulo}
    </h3>
    {children}
  </section>
);

// Diálogo "Ver detalle" de la página Entregas: a quién llamar, a dónde ir (con mapa y link a
// Google Maps), cuánto cobrar y qué productos lleva.
export const DialogoEntrega = ({ pedido, onClose }: { pedido: PedidoEntrega; onClose: () => void }) =>
  createPortal(
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999] px-4 py-6">
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-xl max-h-full flex flex-col text-black"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-entrega"
      >
        <div className="flex items-center justify-between bg-gray-200 rounded-t-xl px-6 py-4">
          <h2 id="titulo-entrega" className="text-xl text-gray-700">
            Orden {pedido.id}
          </h2>
          <button onClick={onClose} aria-label="Cerrar" className="text-gray-600 hover:text-black">
            <MdClose className="text-2xl" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5 text-sm">
          <Seccion icono={<FiUser />} titulo="Cliente">
            <p>{pedido.nombreCliente ?? "—"}</p>
            {pedido.telefonoCliente && pedido.telefonoCliente !== "Sin especificar" ? (
              <a href={`tel:${pedido.telefonoCliente.replace(/[^\d+]/g, "")}`} className="text-amber-700 font-medium hover:underline">
                Llamar al {pedido.telefonoCliente}
              </a>
            ) : (
              <p className="text-gray-500">Sin teléfono cargado</p>
            )}
          </Seccion>

          <Seccion icono={<FiMapPin />} titulo="Entrega">
            <p>{pedido.domicilioSnapshot}</p>
            {pedido.aclaracionDomicilio && <p className="text-gray-600">Aclaración: {pedido.aclaracionDomicilio}</p>}
            <p className="text-gray-600 mb-2">Hora estimada: {pedido.horaEstimadaFinalizacion.slice(0, 5)} hs</p>
            <iframe
              title={`Mapa de ${pedido.domicilioSnapshot}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(consultaMapa(pedido))}&output=embed`}
              className="w-full h-52 rounded border-0"
              loading="lazy"
            />
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consultaMapa(pedido))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 border border-gray-500 rounded-md px-3 py-1 hover:bg-gray-100"
            >
              Abrir en Google Maps
            </a>
          </Seccion>

          <Seccion icono={<FiCreditCard />} titulo="Cobro">
            <p className={pedido.formaPago === "EFECTIVO" && pedido.estadoPago !== "PAGADO" ? "font-semibold text-amber-800" : ""}>
              {textoCobro(pedido)}
            </p>
            <p className="text-gray-600">Total de la orden: {pesos(pedido.total)}</p>
          </Seccion>

          <Seccion icono={<FiList />} titulo="Productos">
            <ul className="divide-y divide-gray-100">
              {pedido.items.map((item, i) => (
                <Item key={i} item={item} />
              ))}
            </ul>
          </Seccion>
        </div>
        <div className="flex justify-end px-6 py-3 border-t">
          <button onClick={onClose} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root")!
  );

export default DialogoEntrega;
