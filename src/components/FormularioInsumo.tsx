import { useEffect, useState } from "react";
import AsistentePasos from "./AsistentePasos";
import SelectorImagen, { faltanteImagen, type EstadoImagen } from "./SelectorImagen";
import { useAuth } from "../context/AuthContext";
import { UnidadMedida } from "../classes/UnidadMedidaClass";
import type { Categoria } from "../classes/CategoriaClass";
import type { InsumoDto } from "../pages/Insumo";
import Modal from "./Modal";
import { FormularioUnidadMedida } from "./FormularioUnidadMedida";
import { useCategoria } from "../context/CategoriaContext";
import type { CategoriaDto } from "../pages/Categorias";
import InputNumerico from "./InputNumerico";
import { convertirCantidad, factorDeUnidad } from "../utils/unidades";
import { urlDeImagen } from "../utils/imagen";

const CLASE_INPUT =
  "border border-gray-300 rounded-lg px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400";

// El stock se guarda siempre en la unidad base (Kilos/Litros/Unidad), pero el admin lo tipea
// y lo ve en la unidad que el insumo tiene elegida. Sin convertir, cambiar de Kilos a Gramos
// sin retocar el número reinterpretaría el mismo valor como 1000 veces más stock del real.
const factorDe = (unidad: UnidadMedida | null) => factorDeUnidad(unidad?.denominacion);

export interface InsumoRecord {
  denominacion: string;
  precioVenta: number;
  precioCompra: number;
  margen: number | null;
  stockActual: number;
  stockMinimo: number;
  stockMaximo: number;
  esParaElaborar: boolean;
  unidadMedida: UnidadMedida;
  imagenUrl: string | null;
  categoria: CategoriaDto;
}

interface Props {
  modoEdicion: boolean;
  setModoEdicion: (value: boolean) => void;
  denominacion: string;
  setDenominacion: (value: string) => void;
  precioCompra: number | "";
  setPrecioCompra: (value: number | "") => void;
  precioVenta: number | "";
  setPrecioVenta: (value: number | "") => void;
  margen: number | "";
  setMargen: (value: number | "") => void;
  stockActual: number | "";
  setStockActual: (value: number | "") => void;
  stockMinimo: number | "";
  setStockMinimo: (value: number | "") => void;
  stockMaximo: number | "";
  setStockMaximo: (value: number | "") => void;
  esParaElaborar: boolean;
  setEsParaElaborar: (value: boolean) => void;
  unidadMedida: UnidadMedida | null;
  setUnidadMedida: (value: UnidadMedida | null) => void;
  categoria: Categoria | null;
  setCategoria: (value: Categoria | null) => void;
  unidadesMedida: UnidadMedida[];
  categorias: Categoria[];
  onSubmit: (insumo: InsumoDto) => void | Promise<void>;
  onCancel: () => void;
  // Foto que el insumo ya tiene (al editar); null si no tiene o es un alta.
  imagenUrlInicial: string | null;
}

export const FormularioInsumo = ({
  modoEdicion,
  setModoEdicion,
  denominacion,
  setDenominacion,
  precioCompra,
  setPrecioCompra,
  precioVenta,
  setPrecioVenta,
  margen,
  setMargen,
  stockActual,
  setStockActual,
  stockMinimo,
  setStockMinimo,
  stockMaximo,
  setStockMaximo,
  esParaElaborar,
  setEsParaElaborar,
  unidadMedida,
  setUnidadMedida,
  categoria,
  setCategoria,
  unidadesMedida,
  categorias,
  onSubmit,
  onCancel,
  imagenUrlInicial,
}: Props) => {
  // Se decide al abrir el formulario: un insumo con margen cargado se edita por margen;
  // uno nuevo arranca por margen; uno con solo precio (margen vacío o 0) por precio.
  const [modoPrecio, setModoPrecio] = useState<"margen" | "precio">(() =>
    margen === "" ? (precioVenta === "" ? "margen" : "precio") : margen > 0 ? "margen" : "precio"
  );

  const precioVentaCalculado =
    precioCompra === "" || margen === ""
      ? null
      : Math.round(precioCompra * (1 + margen / 100) * 100) / 100;
  const margenCalculado =
    precioCompra === "" || precioVenta === "" || precioCompra === 0
      ? null
      : Math.round(((precioVenta - precioCompra) / precioCompra) * 10000) / 100;

  // Crear unidades de medida nuevas es solo del admin; el cocinero elige entre las existentes.
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === "ADMIN";

  // Foto (mismo flujo que Productos): se elige acá y se sube recién al guardar.
  const [imagenUrl, setImagenUrl] = useState<string | null>(imagenUrlInicial);
  const [archivoFoto, setArchivoFoto] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const fotoMostrada = vistaPrevia ?? urlDeImagen(imagenUrl);

  const limpiarFotoElegida = () => {
    if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    setVistaPrevia(null);
    setArchivoFoto(null);
  };

  // Paso 2: si hay una imagen y no carga, no deja seguir.
  const [estadoImagen, setEstadoImagen] = useState<EstadoImagen>(imagenUrlInicial ? "ok" : "sin-imagen");
  const [guardando, setGuardando] = useState(false);

  const handleQuitarFoto = () => {
    limpiarFotoElegida();
    setImagenUrl(null);
  };

  // Para elaborar -> categorías de insumos (Lácteos...). Se vende directo -> categorías de
  // productos (Bebidas...), que es donde aparece en el menú del cliente.
  const tipoCategoria = esParaElaborar ? "INSUMO" : "PRODUCTO";

  const handleCambiarParaElaborar = (valor: boolean) => {
    setEsParaElaborar(valor);
    const tipoNuevo = valor ? "INSUMO" : "PRODUCTO";
    if (categoria && categoria.tipo !== tipoNuevo) {
      setCategoria(null);
      setIdPrincipal("");
      setSubcategorias([]);
    }
  };

  const [modalUnidadAbierto, setModalUnidadAbierto] = useState(false);
  const [denominacionOriginal, setDenominacionOriginal] = useState<
    string | null
  >(null);

  const [unidadesMedidasTemp, setUnidadesMedidasTemp] = useState<
    UnidadMedida[]
  >([]);
  const listaUnidades = [...unidadesMedida, ...unidadesMedidasTemp];

  const { cargarSubcategorias } = useCategoria();
  const principales = categorias.filter((c) => !c.categoriaPadre && c.tipo === tipoCategoria);
  // Al editar, la categoría guardada puede ser una subcategoría: su padre es la principal.
  const [idPrincipal, setIdPrincipal] = useState<number | "">(categoria?.categoriaPadre?.id ?? categoria?.id ?? "");
  const [subcategorias, setSubcategorias] = useState<Categoria[]>([]);

  useEffect(() => {
    if (idPrincipal !== "") cargarSubcategorias(idPrincipal).then(setSubcategorias);
    // Solo al abrir: después cada cambio de principal carga sus subcategorías.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const elegirPrincipal = async (id: number | "") => {
    setIdPrincipal(id);
    setSubcategorias([]);
    setCategoria(principales.find((c) => c.id === id) ?? null);
    if (id !== "") setSubcategorias(await cargarSubcategorias(id));
  };

  const elegirSubcategoria = (id: number | "") => {
    setCategoria(subcategorias.find((c) => c.id === id) ?? principales.find((c) => c.id === idPrincipal) ?? null);
  };

  const handleSubmit = async () => {

    const precioVentaFinal =
      modoPrecio === "margen" ? precioVentaCalculado : precioVenta === "" ? null : precioVenta;

    if (
      precioCompra === "" ||
      precioVentaFinal === null ||
      (modoPrecio === "margen" && margen === "") ||
      stockActual === "" ||
      stockMinimo === "" ||
      stockMaximo === "" ||
      !unidadMedida ||
      !categoria
    ) {
      alert("Todos los campos deben estar completos.");
      return;
    }
    if (precioVentaFinal <= 0) {
      alert("El precio de venta debe ser mayor a 0.");
      return;
    }

    const nuevoInsumo: InsumoDto = {
      denominacion,
      precioVenta: precioVentaFinal,
      precioCompra: Number(precioCompra),
      // Con margen el backend calcula el precio; sin margen usa el precio ingresado.
      margen: modoPrecio === "margen" ? Number(margen) : null,
      stockActual: Number(stockActual),
      stockMinimo: Number(stockMinimo),
      stockMaximo: Number(stockMaximo),
      esParaElaborar,
      unidadMedida,
      categoria,
      imagenUrl,
      archivoFoto,
    };

    setGuardando(true);
    try {
      await onSubmit(nuevoInsumo);
    } finally {
      setGuardando(false);
    }
  };
  const handleGuardarUnidad = (nuevaUnidad: UnidadMedida) => {
    setUnidadMedida(nuevaUnidad);

    setUnidadesMedidasTemp((prev) => {
      if (modoEdicion && denominacionOriginal) {
        return prev.map((r) =>
          r.denominacion.trim().toLowerCase() ===
          denominacionOriginal.trim().toLowerCase()
            ? nuevaUnidad
            : r
        );
      } else {
        const existe = prev.some(
          (r) =>
            r.denominacion.trim().toLowerCase() ===
            nuevaUnidad.denominacion.trim().toLowerCase()
        );
        if (existe) {
          return prev;
        }
        return [...prev, nuevaUnidad];
      }
    });

    setModoEdicion(true);
    setModalUnidadAbierto(false);
  };

  const abrirModalUnidad = (unidad?: UnidadMedida) => {
    if (unidad) {
      setUnidadMedida(unidad);
      setDenominacionOriginal(unidad.denominacion);
      setModoEdicion(true);
    } else {
      setUnidadMedida(null);
      setDenominacionOriginal(null);
      setModoEdicion(false);
    }
    setModalUnidadAbierto(true);
  };

  return (
    <div>
      <AsistentePasos
        edicion={modoEdicion}
        guardando={guardando}
        onGuardar={handleSubmit}
        pasos={[
          {
            titulo: "Información básica",
            faltante: (!denominacion.trim()
              ? "el título"
              : precioCompra === ""
                ? "el precio de compra"
                : modoPrecio === "margen"
                  ? margen === "" ? "el margen" : precioVentaCalculado !== null && precioVentaCalculado <= 0 ? "un precio de venta mayor a 0" : null
                  : precioVenta === "" || precioVenta <= 0 ? "un precio de venta mayor a 0" : null) ??
              (stockActual === "" || stockMinimo === "" || stockMaximo === ""
                ? "los tres stocks"
                : stockMinimo > stockMaximo
                  ? "que el stock mínimo no supere al máximo"
                  : !unidadMedida
                    ? "la unidad de medida"
                    : null),
            contenido: (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1 md:col-span-2">
                    <span className="text-xs text-gray-500">Título *</span>
                    <input type="text" value={denominacion} onChange={(e) => setDenominacion(e.target.value)} className={CLASE_INPUT} />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-gray-500">Precio de compra *</span>
                    <InputNumerico value={precioCompra} onChange={setPrecioCompra} className={CLASE_INPUT} />
                  </label>
                </div>

                <div className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3">
                  <span className="text-xs text-gray-500">Precio de venta *: definilo por una de estas dos opciones</span>
                  <div className="flex flex-wrap gap-6 text-gray-700">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="modoPrecio" checked={modoPrecio === "margen"} onChange={() => setModoPrecio("margen")} className="accent-green-500" />
                      Por margen de ganancia (%)
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="modoPrecio" checked={modoPrecio === "precio"} onChange={() => setModoPrecio("precio")} className="accent-green-500" />
                      Por precio de venta
                    </label>
                  </div>
                  {modoPrecio === "margen" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Margen (%)</span>
                        <InputNumerico value={margen} onChange={setMargen} className={CLASE_INPUT} />
                      </label>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Precio de venta resultante</span>
                        <span className="px-3 py-2 font-semibold">{precioVentaCalculado === null ? "—" : `$${precioVentaCalculado}`}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Precio de venta</span>
                        <InputNumerico value={precioVenta} onChange={setPrecioVenta} className={CLASE_INPUT} />
                      </label>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Margen resultante</span>
                        <span className="px-3 py-2 font-semibold">{margenCalculado === null ? "—" : `${margenCalculado}%`}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: "Stock actual *", value: stockActual, setter: setStockActual },
                    { label: "Stock mínimo *", value: stockMinimo, setter: setStockMinimo },
                    { label: "Stock máximo *", value: stockMaximo, setter: setStockMaximo },
                  ].map(({ label, value, setter }) => (
                    <label className="flex flex-col gap-1" key={label}>
                      <span className="text-xs text-gray-500">{label}</span>
                      <InputNumerico value={value} onChange={setter} className={CLASE_INPUT} />
                    </label>
                  ))}
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">Unidad de medida *</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={unidadMedida?.denominacion || ""}
                      onChange={(e) => {
                        const selected = listaUnidades.find((u) => u.denominacion === e.target.value) || null;
                        // Convierte el stock ya cargado a la nueva unidad (ej. 1.85 Kilos -> 1850
                        // Gramos) para que siga representando la misma cantidad real. Si no se
                        // reconoce alguna de las dos unidades, no se toca nada.
                        const factorViejo = factorDe(unidadMedida);
                        const factorNuevo = factorDe(selected);
                        if (factorViejo !== null && factorNuevo !== null && factorViejo !== factorNuevo) {
                          const convertir = (valor: number | "") => (valor === "" ? "" : convertirCantidad(valor, factorViejo, factorNuevo));
                          setStockActual(convertir(stockActual));
                          setStockMinimo(convertir(stockMinimo));
                          setStockMaximo(convertir(stockMaximo));
                        }
                        setUnidadMedida(selected);
                      }}
                      className={CLASE_INPUT}
                    >
                      <option value="" disabled>
                        Seleccioná una unidad
                      </option>
                      {listaUnidades.map((unidad) => (
                        <option key={unidad.id} value={unidad.denominacion}>
                          {unidad.denominacion}
                        </option>
                      ))}
                    </select>
                    {!modoEdicion && esAdmin && (
                      <button type="button" onClick={() => abrirModalUnidad(unidadMedida || undefined)} className="px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600">
                        {unidadMedida ? "Editar" : "+ Añadir"}
                      </button>
                    )}
                  </div>
                </div>

                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={esParaElaborar} onChange={(e) => handleCambiarParaElaborar(e.target.checked)} className="accent-green-500 w-4 h-4" />
                  ¿Es para elaborar?
                  <span className="text-xs text-gray-500">
                    {esParaElaborar ? "Se usa en recetas. No aparece en el menú." : "Se vende directo: aparece en el menú del cliente, en su categoría."}
                  </span>
                </label>
              </div>
            ),
          },
          {
            titulo: "Especifica una imagen",
            faltante: faltanteImagen(estadoImagen),
            contenido: (
              <SelectorImagen
                vista={fotoMostrada}
                onEstado={setEstadoImagen}
                onArchivo={(archivo) => {
                  limpiarFotoElegida();
                  setArchivoFoto(archivo);
                  setVistaPrevia(URL.createObjectURL(archivo));
                }}
                onUrl={(url) => {
                  limpiarFotoElegida();
                  setImagenUrl(url);
                }}
                onQuitar={handleQuitarFoto}
              />
            ),
          },
          {
            titulo: "Especifica las categorías",
            faltante: !categoria ? "elegir la categoría principal" : null,
            contenido: (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">Categoría principal * ({esParaElaborar ? "de insumos" : "del catálogo"})</span>
                  <select value={idPrincipal} onChange={(e) => elegirPrincipal(e.target.value === "" ? "" : Number(e.target.value))} className={CLASE_INPUT}>
                    <option value="">Seleccioná una categoría</option>
                    {principales.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.denominacion}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">Subcategoría</span>
                  <select
                    value={categoria && categoria.id !== idPrincipal ? categoria.id : ""}
                    onChange={(e) => elegirSubcategoria(e.target.value === "" ? "" : Number(e.target.value))}
                    disabled={subcategorias.length === 0}
                    className={`${CLASE_INPUT} disabled:bg-gray-100`}
                  >
                    <option value="">{subcategorias.length === 0 ? "Sin subcategorías" : "Ninguna"}</option>
                    {subcategorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.denominacion}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ),
          },
          {
            titulo: "Confirmar",
            faltante: null,
            contenido: (
              <div className="flex gap-4 rounded-lg border border-gray-200 p-3 text-sm">
                <div className="h-24 w-24 shrink-0 rounded bg-gray-200 overflow-hidden">
                  {fotoMostrada && <img src={fotoMostrada} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="space-y-1">
                  <p className="font-semibold">{denominacion || "Título"}</p>
                  <p className="text-gray-600">
                    Compra ${precioCompra === "" ? "—" : precioCompra} · Venta $
                    {modoPrecio === "margen" ? precioVentaCalculado ?? "—" : precioVenta === "" ? "—" : precioVenta}
                    {modoPrecio === "margen" && margen !== "" ? ` (margen ${margen}%)` : ""}
                  </p>
                  <p className="text-xs text-gray-500">
                    Stock {stockActual === "" ? "—" : stockActual} (mín. {stockMinimo === "" ? "—" : stockMinimo}, máx. {stockMaximo === "" ? "—" : stockMaximo}) {unidadMedida?.denominacion ?? ""}
                  </p>
                  <p className="text-xs text-gray-500">
                    {[principales.find((c) => c.id === idPrincipal)?.denominacion, categoria && categoria.id !== idPrincipal ? categoria.denominacion : null]
                      .filter(Boolean)
                      .join(" › ") || "Sin categoría"}{" "}
                    · {esParaElaborar ? "Para elaborar" : "Se vende directo"}
                  </p>
                </div>
              </div>
            ),
          },
        ]}
      />
      <div className="flex justify-end pt-2">
        <button type="button" onClick={onCancel} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
          Cancelar
        </button>
      </div>
      {modalUnidadAbierto && (
        <Modal
          isOpen={modalUnidadAbierto}
          onClose={() => setModalUnidadAbierto(false)}
          titulo={modoEdicion ? "Editar Unidad Medida" : "Nueva Unidad Medida"}
        >
          <FormularioUnidadMedida
            onClose={() => setModalUnidadAbierto(false)}
            onGuardar={handleGuardarUnidad}
            unidadEnEdicion={unidadMedida}
            modoEdicion={modoEdicion}
          />
        </Modal>
      )}
    </div>
  );
};
