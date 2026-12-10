import { useCallback, useEffect, useMemo, useState } from "react";
import HeaderAdmin from "../components/HeaderAdmin";
import SideBar from "../components/SideBar";
import { Modal } from "../components/Modal";
import SnackBar from "../components/SnackBar";
import { mensajeDeError } from "../api/client";
import { insumosParaCompra, listarCompras, registrarCompra, type Compra, type InsumoParaCompra } from "../services/compraService";
import { unidadBase } from "../utils/unidades";
import { descargarExcel, fechaExcel, type ColumnaExcel } from "../utils/excel";

// Sección "Compras" del panel: lo que llega de un proveedor se carga de una vez, con varios
// insumos. Cada renglón suma al stock y actualiza el costo del insumo igual que "Añadir
// existencia" de la ficha (donde también se puede corregir o borrar cada carga).

const hoyIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const pesos = (n: number) => `$${Number(n).toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
const numero = (n: number) => Number(n).toLocaleString("es-AR", { maximumFractionDigits: 3 });
const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

// Una compra se exporta con un renglón por insumo.
type RenglonExcel = { compra: Compra; item: Compra["items"][number] };
const COLUMNAS_EXCEL: ColumnaExcel<RenglonExcel>[] = [
  { titulo: "Compra", valor: (r) => r.compra.id, ancho: 8 },
  { titulo: "Fecha", valor: (r) => fechaExcel(r.compra.fecha), ancho: 12 },
  { titulo: "Proveedor", valor: (r) => r.compra.proveedor ?? "", ancho: 22 },
  { titulo: "Insumo", valor: (r) => r.item.insumo, ancho: 24 },
  { titulo: "Cantidad", valor: (r) => r.item.cantidad, ancho: 10 },
  { titulo: "Unidad", valor: (r) => r.item.unidad ?? "", ancho: 8 },
  { titulo: "Costo unitario", valor: (r) => r.item.costoUnitario, ancho: 14 },
  { titulo: "Subtotal", valor: (r) => r.item.costoTotal, ancho: 12 },
  { titulo: "Vencimiento", valor: (r) => fechaExcel(r.item.fechaVencimiento), ancho: 12 },
];

export const Compras = () => {
  const [compras, setCompras] = useState<Compra[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [nueva, setNueva] = useState(false);
  const [vista, setVista] = useState<Compra | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const cargar = useCallback(() => {
    listarCompras()
      .then((c) => {
        setCompras(c);
        setError(null);
      })
      .catch((e) => setError(mensajeDeError(e)));
  }, []);
  useEffect(cargar, [cargar]);

  const q = busqueda.trim().toLowerCase();
  const visibles = (compras ?? []).filter(
    (c) =>
      !q ||
      String(c.id).includes(q) ||
      (c.proveedor ?? "").toLowerCase().includes(q) ||
      c.items.some((i) => i.insumo.toLowerCase().includes(q))
  );

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderAdmin />
      <div className="flex flex-1">
        <SideBar />
        <main className="flex-1 min-w-0 py-10 px-6 lg:px-8 bg-gray-100">
          <div className="max-w-6xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold">Compras</h1>
                <p className="text-sm text-gray-600">Cargá lo que llegó del proveedor: suma al stock y actualiza el costo de cada insumo.</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!compras || compras.length === 0}
                  onClick={() =>
                    compras && descargarExcel("compras", COLUMNAS_EXCEL, compras.flatMap((c) => c.items.map((item) => ({ compra: c, item }))), "Compras")
                  }
                  className="rounded-md bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-500 disabled:opacity-50 cursor-pointer"
                >
                  Exportar a Excel
                </button>
                <button type="button" onClick={() => setNueva(true)} className="rounded-md bg-mostaza px-4 py-2 text-sm font-semibold text-carbon hover:bg-amber-300 cursor-pointer">
                  + Nueva compra
                </button>
              </div>
            </div>

            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por número, proveedor o insumo..."
              aria-label="Buscar compras"
              className="w-full max-w-md rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            />

            {error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>}

            <section className="bg-white rounded-lg shadow">
              {compras === null && !error ? (
                <p className="px-5 py-6 text-sm text-gray-500">Cargando...</p>
              ) : visibles.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-gray-500">
                  {q ? "No hay compras que coincidan con la búsqueda." : "Todavía no cargaste compras. Usá \"+ Nueva compra\"."}
                </p>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 text-gray-700">
                    <tr>
                      <th className="px-4 py-2.5">Compra</th>
                      <th className="px-4 py-2.5">Fecha</th>
                      <th className="px-4 py-2.5">Proveedor</th>
                      <th className="px-4 py-2.5">Insumos</th>
                      <th className="px-4 py-2.5 text-right">Total</th>
                      <th className="px-4 py-2.5"><span className="sr-only">Acciones</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibles.map((c) => (
                      <tr key={c.id} className="border-t">
                        <td className="px-4 py-2.5 font-medium">#{c.id}</td>
                        <td className="px-4 py-2.5">{fecha(c.fecha)}</td>
                        <td className="px-4 py-2.5">{c.proveedor ?? "—"}</td>
                        <td className="px-4 py-2.5 text-gray-700">
                          {c.items.length === 0 ? "—" : c.items.map((i) => i.insumo).join(", ")}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{pesos(c.total)}</td>
                        <td className="px-4 py-2.5 text-right">
                          <button type="button" onClick={() => setVista(c)} className="rounded-md border border-gray-400 px-2 py-1 text-[13px] hover:border-carbon cursor-pointer">
                            Ver
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </main>
      </div>

      {nueva && (
        <FormularioCompra
          onClose={() => setNueva(false)}
          onGuardada={(c) => {
            setNueva(false);
            setAviso(`Compra #${c.id} cargada: ${c.items.length} ${c.items.length === 1 ? "insumo" : "insumos"} por ${pesos(c.total)}`);
            cargar();
          }}
        />
      )}

      <Modal isOpen={vista !== null} onClose={() => setVista(null)} titulo={vista ? `Compra #${vista.id}` : ""} className="max-w-3xl">
        {vista && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-1">
              <dt className="text-gray-500">Fecha</dt>
              <dd>{fecha(vista.fecha)}</dd>
              <dt className="text-gray-500">Proveedor</dt>
              <dd>{vista.proveedor ?? "—"}</dd>
              <dt className="text-gray-500">Cargada por</dt>
              <dd>{vista.registradaPor ?? "—"}</dd>
              {vista.observaciones && (
                <>
                  <dt className="text-gray-500">Observaciones</dt>
                  <dd>{vista.observaciones}</dd>
                </>
              )}
            </dl>
            <table className="w-full text-left">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="px-3 py-2">Insumo</th>
                  <th className="px-3 py-2">Cantidad</th>
                  <th className="px-3 py-2">Costo unitario</th>
                  <th className="px-3 py-2">Vence</th>
                  <th className="px-3 py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {vista.items.map((i) => (
                  <tr key={i.existenciaId} className="border-t">
                    <td className="px-3 py-2">{i.insumo}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {numero(i.cantidad)} {i.unidad}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {pesos(i.costoUnitario)} x {unidadBase(i.unidad)}
                    </td>
                    <td className="px-3 py-2">{fecha(i.fechaVencimiento)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{pesos(i.costoTotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t font-semibold">
                  <td className="px-3 py-2" colSpan={4}>
                    Total
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{pesos(vista.total)}</td>
                </tr>
              </tfoot>
            </table>
            <p className="text-xs text-gray-500">Para corregir o borrar un renglón, hacelo desde la ficha del insumo (Insumos → Ver).</p>
          </div>
        )}
      </Modal>

      <SnackBar mensaje={aviso} onCerrar={cerrarAviso} />
    </div>
  );
};

interface Renglon {
  clave: number;
  insumoId: number | "";
  cantidad: string;
  costo: string;
  vencimiento: string;
}

const CAMPO = "w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm";
let siguienteClave = 1;
const renglonVacio = (): Renglon => ({ clave: siguienteClave++, insumoId: "", cantidad: "", costo: "", vencimiento: "" });

const FormularioCompra = ({ onClose, onGuardada }: { onClose: () => void; onGuardada: (c: Compra) => void }) => {
  const [insumos, setInsumos] = useState<InsumoParaCompra[]>([]);
  const [fechaCompra, setFechaCompra] = useState(hoyIso);
  const [proveedor, setProveedor] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [renglones, setRenglones] = useState<Renglon[]>(() => [renglonVacio()]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    insumosParaCompra()
      .then(setInsumos)
      .catch((e) => setError(mensajeDeError(e)));
  }, []);

  const porId = useMemo(() => new Map(insumos.map((i) => [i.id, i])), [insumos]);
  const cambiar = (clave: number, cambios: Partial<Renglon>) =>
    setRenglones((rs) => rs.map((r) => (r.clave === clave ? { ...r, ...cambios } : r)));

  const subtotal = (r: Renglon) => {
    const ins = r.insumoId === "" ? undefined : porId.get(r.insumoId);
    const cant = Number(r.cantidad);
    const costo = Number(r.costo);
    if (!ins || !(cant > 0) || !(costo > 0)) return 0;
    // El costo es por unidad base (kg / l): una cantidad en gr o ml se pasa a esa unidad.
    const factor = unidadBase(ins.unidad) !== ins.unidad ? 1 / 1000 : 1;
    return cant * factor * costo;
  };
  const total = renglones.reduce((s, r) => s + subtotal(r), 0);

  const completos = renglones.filter((r) => r.insumoId !== "" && Number(r.cantidad) > 0 && Number(r.costo) > 0 && r.vencimiento);
  const usados = new Set(renglones.map((r) => r.insumoId).filter((id) => id !== ""));
  const puedeGuardar = !guardando && completos.length === renglones.length && renglones.length > 0 && !!fechaCompra;

  const guardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      const c = await registrarCompra({
        fecha: fechaCompra,
        proveedor,
        observaciones,
        items: renglones.map((r) => ({
          insumoId: Number(r.insumoId),
          cantidad: Number(r.cantidad),
          costoUnitario: Number(r.costo),
          fechaVencimiento: r.vencimiento,
        })),
      });
      onGuardada(c);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} titulo="Nueva compra" className="max-w-4xl">
      <form
        className="space-y-4 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (puedeGuardar) guardar();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
          <label className="block">
            <span className="font-medium">Fecha*</span>
            <input type="date" value={fechaCompra} max={hoyIso()} onChange={(e) => setFechaCompra(e.target.value)} className={CAMPO} />
          </label>
          <label className="block">
            <span className="font-medium">Proveedor</span>
            <input type="text" value={proveedor} maxLength={120} onChange={(e) => setProveedor(e.target.value)} placeholder="Ej. Frigorífico Cuyo" className={CAMPO} />
          </label>
        </div>

        <table className="w-full text-left">
          <thead className="text-gray-600">
            <tr>
              <th className="py-1 pr-2 font-medium">Insumo*</th>
              <th className="py-1 pr-2 font-medium w-32">Cantidad*</th>
              <th className="py-1 pr-2 font-medium w-36">Costo unitario*</th>
              <th className="py-1 pr-2 font-medium w-36">Vencimiento*</th>
              <th className="py-1 pr-2 font-medium w-24 text-right">Subtotal</th>
              <th className="py-1 w-20"><span className="sr-only">Quitar</span></th>
            </tr>
          </thead>
          <tbody>
            {renglones.map((r, n) => {
              const ins = r.insumoId === "" ? undefined : porId.get(r.insumoId);
              return (
                <tr key={r.clave} className="align-top">
                  <td className="py-1 pr-2">
                    <select
                      aria-label={`Insumo del renglón ${n + 1}`}
                      value={r.insumoId}
                      onChange={(e) => {
                        const id = e.target.value === "" ? "" : Number(e.target.value);
                        const elegido = id === "" ? undefined : porId.get(id);
                        cambiar(r.clave, { insumoId: id, costo: r.costo || (elegido?.precioCompra ? String(elegido.precioCompra) : "") });
                      }}
                      className={CAMPO}
                    >
                      <option value="">Elegí un insumo...</option>
                      {insumos.map((i) => (
                        <option key={i.id} value={i.id} disabled={usados.has(i.id) && i.id !== r.insumoId}>
                          {i.denominacion}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-1 pr-2">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        aria-label={`Cantidad del renglón ${n + 1}`}
                        value={r.cantidad}
                        onChange={(e) => cambiar(r.clave, { cantidad: e.target.value })}
                        className={CAMPO}
                      />
                      <span className="w-6 text-xs text-gray-500">{ins?.unidad}</span>
                    </div>
                  </td>
                  <td className="py-1 pr-2">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500">$</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        aria-label={`Costo unitario del renglón ${n + 1}`}
                        value={r.costo}
                        onChange={(e) => cambiar(r.clave, { costo: e.target.value })}
                        className={CAMPO}
                      />
                    </div>
                    {ins && <span className="text-xs text-gray-500">por {unidadBase(ins.unidad)}</span>}
                  </td>
                  <td className="py-1 pr-2">
                    <input
                      type="date"
                      min={fechaCompra}
                      aria-label={`Vencimiento del renglón ${n + 1}`}
                      value={r.vencimiento}
                      onChange={(e) => cambiar(r.clave, { vencimiento: e.target.value })}
                      className={CAMPO}
                    />
                  </td>
                  <td className="py-2.5 pr-2 text-right tabular-nums">{pesos(subtotal(r))}</td>
                  <td className="py-1 text-right">
                    <button
                      type="button"
                      disabled={renglones.length === 1}
                      onClick={() => setRenglones((rs) => rs.filter((x) => x.clave !== r.clave))}
                      className="rounded-md border border-red-600 px-2 py-1 text-[13px] text-red-700 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setRenglones((rs) => [...rs, renglonVacio()])}
            className="rounded-md border border-gray-400 px-3 py-1.5 hover:border-carbon cursor-pointer"
          >
            + Agregar insumo
          </button>
          <p className="text-base">
            Total: <span className="font-bold tabular-nums">{pesos(total)}</span>
          </p>
        </div>

        <label className="block">
          <span className="font-medium">Observaciones</span>
          <input type="text" value={observaciones} maxLength={255} onChange={(e) => setObservaciones(e.target.value)} placeholder="Ej. número de remito" className={CAMPO} />
        </label>

        {error && <p role="alert" className="text-red-700 bg-red-50 border border-red-200 rounded-md p-2">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50 cursor-pointer">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!puedeGuardar}
            className="rounded-md bg-mostaza px-4 py-2 font-semibold text-carbon hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {guardando ? "Guardando..." : "Guardar compra"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default Compras;
