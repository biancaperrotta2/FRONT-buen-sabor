import { useCallback, useEffect, useState } from "react";
import HeaderAdmin from "../components/HeaderAdmin";
import SideBar from "../components/SideBar";
import DialogoOrden, { ETIQUETA_ESTADO } from "../components/DialogoOrden";
import SnackBar from "../components/SnackBar";
import { mensajeDeError } from "../api/client";
import { ventasDelDia, type VentasDia as Datos } from "../services/ventasService";
import { nombreFormaPago } from "../utils/formaPago";
import { descargarExcel, type ColumnaExcel } from "../utils/excel";

// Sección "Ventas del día" del panel: cómo viene el día (o un día anterior). Una venta es un
// pedido entregado; los que siguen en curso y los cancelados se muestran aparte.

const hoyIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const moverDia = (iso: string, dias: number) => {
  const [a, m, d] = iso.split("-").map(Number);
  const f = new Date(a, m - 1, d + dias);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
};
const pesos = (n: number) => `$${Number(n).toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
const fechaLarga = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};
const ENTREGA: Record<string, string> = { DELIVERY: "Delivery", TAKE_AWAY: "Retiro en el local" };

const COLOR_ESTADO: Record<string, string> = {
  ENTREGADO: "bg-green-100 text-green-800",
  CANCELADO: "bg-gray-200 text-gray-600",
};

type Orden = Datos["ordenes"][number];
const COLUMNAS_EXCEL: ColumnaExcel<Orden>[] = [
  { titulo: "Orden", valor: (o) => o.id, ancho: 8 },
  { titulo: "Hora", valor: (o) => o.hora?.slice(0, 5) ?? "", ancho: 8 },
  { titulo: "Cliente", valor: (o) => o.cliente ?? "", ancho: 26 },
  { titulo: "Productos", valor: (o) => o.productos, ancho: 10 },
  { titulo: "Entrega", valor: (o) => ENTREGA[o.tipoEnvio], ancho: 18 },
  { titulo: "Forma de pago", valor: (o) => nombreFormaPago(o.formaPago), ancho: 16 },
  { titulo: "Estado", valor: (o) => ETIQUETA_ESTADO[o.estado], ancho: 12 },
  { titulo: "Total", valor: (o) => o.total, ancho: 12 },
];

export const VentasDia = () => {
  const [fecha, setFecha] = useState(hoyIso);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [abierta, setAbierta] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const cargar = useCallback(() => {
    setCargando(true);
    ventasDelDia(fecha)
      .then((d) => {
        setDatos(d);
        setError(null);
      })
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, [fecha]);

  useEffect(() => {
    cargar();
    // Hoy se actualiza solo mientras la pantalla está abierta.
    if (fecha !== hoyIso()) return;
    const i = setInterval(cargar, 30000);
    return () => clearInterval(i);
  }, [cargar, fecha]);

  const esHoy = fecha === hoyIso();
  const maxTotal = Math.max(1, ...(datos?.porFormaPago.map((f) => f.total) ?? []), ...(datos?.porTipoEnvio.map((f) => f.total) ?? []));

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderAdmin />
      <div className="flex flex-1">
        <SideBar />
        <main className="flex-1 min-w-0 py-10 px-6 lg:px-8 bg-gray-100">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">Ventas del día</h1>
                <p className="text-sm text-gray-600 first-letter:uppercase">{fechaLarga(fecha)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setFecha(moverDia(fecha, -1))} className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm hover:border-carbon cursor-pointer">
                  ← Día anterior
                </button>
                <label className="sr-only" htmlFor="fecha-ventas">Fecha</label>
                <input
                  id="fecha-ventas"
                  type="date"
                  value={fecha}
                  max={hoyIso()}
                  onChange={(e) => e.target.value && setFecha(e.target.value)}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  disabled={esHoy}
                  onClick={() => setFecha(moverDia(fecha, 1))}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm hover:border-carbon disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Día siguiente →
                </button>
                {!esHoy && (
                  <button type="button" onClick={() => setFecha(hoyIso())} className="rounded-md bg-mostaza px-3 py-1.5 text-sm font-semibold text-carbon hover:bg-amber-300 cursor-pointer">
                    Hoy
                  </button>
                )}
                <button
                  type="button"
                  disabled={!datos || datos.ordenes.length === 0}
                  onClick={() => datos && descargarExcel(`ventas-${fecha}`, COLUMNAS_EXCEL, datos.ordenes, "Ventas")}
                  className="rounded-md bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-500 disabled:opacity-50 cursor-pointer"
                >
                  Exportar a Excel
                </button>
              </div>
            </div>

            {error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>}

            {cargando && !datos ? (
              <p className="text-sm text-gray-500">Cargando...</p>
            ) : (
              datos && (
                <>
                  <section aria-label="Resumen" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Dato titulo="Total vendido" valor={pesos(datos.totalVendido)} detalle={`${datos.cantidadVentas} ${datos.cantidadVentas === 1 ? "orden entregada" : "órdenes entregadas"}`} destacado />
                    <Dato titulo="Ticket promedio" valor={pesos(datos.ticketPromedio)} detalle="por orden entregada" />
                    <Dato titulo="Ganancia bruta" valor={pesos(datos.ganancia)} detalle={`costo de lo vendido: ${pesos(datos.costoVendido)}`} />
                    <Dato
                      titulo="En curso"
                      valor={pesos(datos.totalEnCurso)}
                      detalle={`${datos.cantidadEnCurso} sin entregar · ${datos.cantidadCanceladas} ${datos.cantidadCanceladas === 1 ? "cancelada" : "canceladas"}`}
                    />
                  </section>

                  <section className="grid gap-4 md:grid-cols-2">
                    <Desglose
                      titulo="Por forma de pago"
                      filas={datos.porFormaPago.map((f) => ({ etiqueta: nombreFormaPago(f.clave), cantidad: f.cantidad, total: f.total }))}
                      max={maxTotal}
                    />
                    <Desglose
                      titulo="Por tipo de entrega"
                      filas={datos.porTipoEnvio.map((f) => ({ etiqueta: ENTREGA[f.clave], cantidad: f.cantidad, total: f.total }))}
                      max={maxTotal}
                    />
                  </section>

                  <section className="bg-white rounded-lg shadow">
                    <h2 className="px-5 py-4 border-b font-semibold">
                      Órdenes del día <span className="text-sm font-normal text-gray-500">({datos.ordenes.length})</span>
                    </h2>
                    {datos.ordenes.length === 0 ? (
                      <p className="px-5 py-8 text-center text-sm text-gray-500">{esHoy ? "Todavía no hay órdenes hoy." : "No hubo órdenes ese día."}</p>
                    ) : (
                      <table className="w-full text-sm text-left">
                        <thead className="bg-gray-100 text-gray-700">
                          <tr>
                            <th className="px-4 py-2.5">Orden</th>
                            <th className="px-4 py-2.5">Hora</th>
                            <th className="px-4 py-2.5">Cliente</th>
                            <th className="px-4 py-2.5">Entrega</th>
                            <th className="px-4 py-2.5">Pago</th>
                            <th className="px-4 py-2.5">Estado</th>
                            <th className="px-4 py-2.5 text-right">Total</th>
                            <th className="px-4 py-2.5"><span className="sr-only">Acciones</span></th>
                          </tr>
                        </thead>
                        <tbody>
                          {datos.ordenes.map((o) => (
                            <tr key={o.id} className={`border-t ${o.estado === "CANCELADO" ? "text-gray-400" : ""}`}>
                              <td className="px-4 py-2.5 font-medium">#{o.id}</td>
                              <td className="px-4 py-2.5 tabular-nums">{o.hora ? o.hora.slice(0, 5) : "—"}</td>
                              <td className="px-4 py-2.5">{o.cliente ?? "—"}</td>
                              <td className="px-4 py-2.5">{ENTREGA[o.tipoEnvio]}</td>
                              <td className="px-4 py-2.5">{nombreFormaPago(o.formaPago)}</td>
                              <td className="px-4 py-2.5">
                                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${COLOR_ESTADO[o.estado] ?? "bg-amber-100 text-amber-900"}`}>
                                  {ETIQUETA_ESTADO[o.estado]}
                                </span>
                              </td>
                              <td className={`px-4 py-2.5 text-right tabular-nums ${o.estado === "CANCELADO" ? "line-through" : "font-semibold"}`}>{pesos(o.total)}</td>
                              <td className="px-4 py-2.5 text-right">
                                <button type="button" onClick={() => setAbierta(o.id)} className="rounded-md border border-gray-400 px-2 py-1 text-[13px] hover:border-carbon cursor-pointer">
                                  Ver
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </section>
                </>
              )
            )}
          </div>
        </main>
      </div>

      {abierta !== null && (
        <DialogoOrden
          idPedido={abierta}
          modo="caja"
          onClose={() => setAbierta(null)}
          onActualizado={(m) => {
            setAviso(m);
            cargar();
          }}
        />
      )}
      <SnackBar mensaje={aviso} onCerrar={cerrarAviso} />
    </div>
  );
};

const Dato = ({ titulo, valor, detalle, destacado = false }: { titulo: string; valor: string; detalle: string; destacado?: boolean }) => (
  <div className={`rounded-lg shadow p-5 ${destacado ? "bg-carbon text-white" : "bg-white"}`}>
    <p className={`text-xs font-semibold uppercase tracking-wide ${destacado ? "text-mostaza" : "text-gray-500"}`}>{titulo}</p>
    <p className="mt-1 text-2xl font-bold tabular-nums">{valor}</p>
    <p className={`mt-1 text-xs ${destacado ? "text-white/70" : "text-gray-500"}`}>{detalle}</p>
  </div>
);

const Desglose = ({ titulo, filas, max }: { titulo: string; filas: { etiqueta: string; cantidad: number; total: number }[]; max: number }) => (
  <div className="bg-white rounded-lg shadow p-5">
    <h2 className="font-semibold mb-3">{titulo}</h2>
    {filas.length === 0 ? (
      <p className="text-sm text-gray-500">Sin ventas entregadas.</p>
    ) : (
      <ul className="space-y-3">
        {filas.map((f) => (
          <li key={f.etiqueta}>
            <div className="flex justify-between text-sm">
              <span>
                {f.etiqueta} <span className="text-gray-500">· {f.cantidad}</span>
              </span>
              <span className="font-semibold tabular-nums">{pesos(f.total)}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-gray-100">
              <div className="h-2 rounded-full bg-mostaza" style={{ width: `${Math.max(2, (f.total / max) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default VentasDia;
