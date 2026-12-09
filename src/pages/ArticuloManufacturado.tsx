import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import SnackBar from "../components/SnackBar";
import HeaderAdmin from "../components/HeaderAdmin";
import SideBar from "../components/SideBar";
import Modal from "../components/Modal";
import { Boton } from "../components/Boton";
import EncabezadoOrdenable from "../components/EncabezadoOrdenable";
import Paginador from "../components/Paginador";
import InputNumerico from "../components/InputNumerico";
import { apiFetchJson, mensajeDeError } from "../api/client";
import { urlDeImagen } from "../utils/imagen";
import { subirImagen } from "../services/imagenService";
import { useProductos, type ManufacturadoDto } from "../context/ProductosContext";
import { useCategoria } from "../context/CategoriaContext";
import { useTablaServidor } from "../hooks/useTablaServidor";
import { listarProductosAdmin } from "../services/productoService";
import type { ArticuloManufacturado as ArticuloManufacturadoModel } from "../classes/ArticuloManufacturadoClass";
import { DetalleProductoAdmin } from "../components/DetalleArticuloAdmin";
import AsistentePasos from "../components/AsistentePasos";
import DialogoConfirmar from "../components/DialogoConfirmar";
import SelectorImagen, { faltanteImagen, type EstadoImagen } from "../components/SelectorImagen";
import { Categoria } from "../classes/CategoriaClass";
import IndicadorDisponibilidad from "../components/IndicadorDisponibilidad";
import BotonActivacion from "../components/BotonActivacion";
import { cambiarActivoProducto } from "../services/productoService";

// Ítem candidato a ingrediente: solo insumos y semielaborados pueden formar parte de la
// receta de un producto (nunca otro plato final ni una promoción — lo valida el backend en
// ArticuloManufacturadoServiceImpl.construirDetalles).
interface ItemIngrediente {
  id: number;
  denominacion: string;
  esSemielaborado: boolean;
}

interface DetalleForm {
  idComponente: number;
  nombreComponente: string;
  esSemielaborado: boolean;
  cantidad: number | "";
}

type FormManufacturado = Omit<ManufacturadoDto, "precioVenta" | "tiempoEstimado" | "detalles"> & {
  precioVenta: number | "";
  tiempoEstimado: number | "";
  detalles: DetalleForm[];
};

const FORM_INICIAL: FormManufacturado = {
  denominacion: "",
  precioVenta: "",
  descripcion: "",
  tiempoEstimado: "",
  preparacion: "",
  unidadMedida: null,
  categoria: null,
  detalles: [],
};

export const ArticuloManufacturados = () => {
  // El cocinero añade, edita y activa/desactiva productos; eliminar es solo del admin.
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === "ADMIN";
  // Las mutaciones siguen viviendo en el contexto (comparten los endpoints con el catálogo
  // público); las filas de la tabla, en cambio, vienen del endpoint paginado dedicado al admin.
  const { agregarProducto, actualizarProducto, eliminarProducto } = useProductos();
  const { categorias } = useCategoria();
  const {
    busqueda,
    setBusqueda,
    pagina,
    setPagina,
    ordenarPor,
    direccion,
    alClickearColumna,
    datos,
    cargando,
    error,
    recargar,
  } = useTablaServidor<ArticuloManufacturadoModel>(listarProductosAdmin);
  const productos = datos?.contenido ?? [];

  const [mostrarModal, setMostrarModal] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [articuloEditandoId, setArticuloEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<FormManufacturado>(FORM_INICIAL);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  // Snack bar al guardar (enunciado: "Se ha guardado con éxito" / "Ha ocurrido un error, y no se pudo guardar").
  const [avisoGuardado, setAvisoGuardado] = useState<string | null>(null);
  const cerrarAvisoGuardado = useCallback(() => setAvisoGuardado(null), []);
  const [guardando, setGuardando] = useState(false);
  const [archivoNuevo, setArchivoNuevo] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);

  // Buscador de ingredientes (insumos + semielaborados) para armar la receta.
  const [busquedaIngrediente, setBusquedaIngrediente] = useState("");
  const [resultadosIngrediente, setResultadosIngrediente] = useState<ItemIngrediente[]>([]);
  const [buscandoIngrediente, setBuscandoIngrediente] = useState(false);

  const fotoMostrada = vistaPrevia ?? urlDeImagen(form.imagenUrl);

  // Asistente: estado de la imagen (paso 2), categoría principal + subcategoría (paso 3) y
  // "¿Desea publicarlo en el catálogo?" (paso 5 = producto activo, se ve en el menú).
  const [estadoImagen, setEstadoImagen] = useState<EstadoImagen>("sin-imagen");
  const [idPrincipal, setIdPrincipal] = useState<number | "">("");
  const [subcategorias, setSubcategorias] = useState<Categoria[]>([]);
  const [publicar, setPublicar] = useState(true);
  const [activoOriginal, setActivoOriginal] = useState(true);
  const { cargarSubcategorias } = useCategoria();
  const principales = categorias.filter((c) => c.tipo === "PRODUCTO" && !c.categoriaPadre);

  const elegirPrincipal = async (id: number | "") => {
    setIdPrincipal(id);
    setSubcategorias([]);
    const principal = principales.find((c) => c.id === id) ?? null;
    setForm((prev) => ({ ...prev, categoria: principal }));
    if (id !== "") setSubcategorias(await cargarSubcategorias(id));
  };

  const elegirSubcategoria = (id: number | "") => {
    const principal = principales.find((c) => c.id === idPrincipal) ?? null;
    const sub = subcategorias.find((c) => c.id === id) ?? null;
    setForm((prev) => ({ ...prev, categoria: sub ?? principal }));
  };

  useEffect(() => {
    if (!mostrarModal || !busquedaIngrediente.trim()) {
      setResultadosIngrediente([]);
      return;
    }
    let cancelado = false;
    setBuscandoIngrediente(true);
    const timeout = setTimeout(async () => {
      try {
        const query = `busqueda=${encodeURIComponent(busquedaIngrediente)}&page=0&size=6`;
        const [insumos, semielaborados] = await Promise.all([
          apiFetchJson<{ contenido: { id: number; denominacion: string; activo?: boolean }[] }>(`/insumos/all?${query}`),
          apiFetchJson<{ id: number; denominacion: string; activo?: boolean }[]>(`/articulo-manufacturado/semielaborados`),
        ]);
        if (cancelado) return;
        const textoBusqueda = busquedaIngrediente.trim().toLowerCase();
        setResultadosIngrediente([
          // Los desactivados no se ofrecen para recetas nuevas (las que ya los usan siguen igual).
          ...insumos.contenido.filter((i) => i.activo !== false).map((i) => ({ ...i, esSemielaborado: false })),
          ...semielaborados
            .filter((s) => s.activo !== false && s.denominacion.toLowerCase().includes(textoBusqueda))
            .map((s) => ({ ...s, esSemielaborado: true })),
        ]);
      } catch {
        if (!cancelado) setResultadosIngrediente([]);
      } finally {
        if (!cancelado) setBuscandoIngrediente(false);
      }
    }, 350);
    return () => {
      cancelado = true;
      clearTimeout(timeout);
    };
  }, [busquedaIngrediente, mostrarModal]);

  const agregarIngrediente = (item: ItemIngrediente) => {
    setForm((prev) => {
      if (prev.detalles.some((d) => d.idComponente === item.id)) return prev;
      return {
        ...prev,
        detalles: [
          ...prev.detalles,
          {
            idComponente: item.id,
            nombreComponente: item.denominacion,
            esSemielaborado: item.esSemielaborado,
            cantidad: 1,
          },
        ],
      };
    });
    setBusquedaIngrediente("");
    setResultadosIngrediente([]);
  };

  const quitarIngrediente = (idComponente: number) => {
    setForm((prev) => ({ ...prev, detalles: prev.detalles.filter((d) => d.idComponente !== idComponente) }));
  };

  const cambiarCantidadIngrediente = (idComponente: number, cantidad: number | "") => {
    setForm((prev) => ({
      ...prev,
      detalles: prev.detalles.map((d) => (d.idComponente === idComponente ? { ...d, cantidad } : d)),
    }));
  };

  const limpiarFotoElegida = () => {
    if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    setVistaPrevia(null);
    setArchivoNuevo(null);
  };

  const handleQuitarFoto = () => {
    limpiarFotoElegida();
    setForm((prev) => ({ ...prev, imagenUrl: null }));
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const abrirModalAgregar = () => {
    setErrorGuardado(null);
    limpiarFotoElegida();
    setBusquedaIngrediente("");
    setForm(FORM_INICIAL);
    setEstadoImagen("sin-imagen");
    setIdPrincipal("");
    setSubcategorias([]);
    setPublicar(true);
    setActivoOriginal(true);
    setModoEdicion(false);
    setArticuloEditandoId(null);
    setMostrarModal(true);
  };

  // La fila de la tabla no trae la preparación ni la foto: se pide el producto completo.
  // Diálogo "Detalle Catálogo" (figura 53); su "Editar" abre el mismo formulario de edición.
  const [enDetalle, setEnDetalle] = useState<ArticuloManufacturadoModel | null>(null);

  const abrirModalEditar = async (articulo: ArticuloManufacturadoModel) => {
    try {
      const completo = await apiFetchJson<any>(`/articulo-manufacturado/${articulo.id}`);
      setErrorGuardado(null);
      limpiarFotoElegida();
      setBusquedaIngrediente("");
      setForm({
        imagenUrl: completo.imagenes?.[0]?.url ?? null,
        denominacion: completo.denominacion,
        precioVenta: completo.precioVenta,
        descripcion: completo.descripcion ?? "",
        tiempoEstimado: completo.tiempoEstimado ?? 0,
        preparacion: completo.preparacion ?? "",
        unidadMedida: articulo.unidadMedida,
        categoria: completo.categoria
          ? new Categoria(completo.categoria.nombre ?? completo.categoria.denominacion, null, completo.categoria.id, "PRODUCTO")
          : null,
        detalles: (completo.detalles ?? []).map((d: any) => ({
          idComponente: d.idComponente,
          nombreComponente: d.nombreComponente,
          esSemielaborado: Boolean(d.esSemielaborado),
          cantidad: d.cantidad,
        })),
      });
      const idPadre: number | undefined = completo.categoria?.categoriaPadre?.id;
      setIdPrincipal(idPadre ?? completo.categoria?.id ?? "");
      setSubcategorias(idPadre != null ? await cargarSubcategorias(idPadre) : completo.categoria?.id != null ? await cargarSubcategorias(completo.categoria.id) : []);
      setEstadoImagen(completo.imagenes?.[0]?.url ? "ok" : "sin-imagen");
      setPublicar(articulo.activo !== false);
      setActivoOriginal(articulo.activo !== false);
      setModoEdicion(true);
      setArticuloEditandoId(articulo.id ?? null);
      setMostrarModal(true);
    } catch (error) {
      alert(`No se pudo abrir el producto: ${mensajeDeError(error)}`);
    }
  };

  const handleGuardar = async () => {
    if (!form.denominacion.trim() || !form.categoria) {
      setErrorGuardado("Denominación y categoría son obligatorias.");
      return;
    }
    if (form.precioVenta === "" || form.precioVenta <= 0) {
      setErrorGuardado("El precio de venta debe ser mayor a 0.");
      return;
    }
    if (!form.descripcion.trim() || !form.preparacion.trim()) {
      setErrorGuardado("La descripción y la preparación son obligatorias.");
      return;
    }
    if (form.detalles.some((d) => d.cantidad === "" || d.cantidad <= 0)) {
      setErrorGuardado("Todos los ingredientes necesitan una cantidad mayor a 0.");
      return;
    }
    if (guardando) return;
    setErrorGuardado(null);
    setGuardando(true);
    try {
      // La foto se sube recién al guardar (así cancelar no deja archivos sueltos en Cloudinary).
      // Si el guardado del producto falla después, la URL queda en el formulario para reintentar
      // sin volver a subirla.
      let imagenUrl = form.imagenUrl ?? null;
      if (archivoNuevo) {
        imagenUrl = await subirImagen(archivoNuevo);
        limpiarFotoElegida();
        setForm((prev) => ({ ...prev, imagenUrl }));
      }
      const datos: ManufacturadoDto = {
        ...form,
        imagenUrl,
        precioVenta: form.precioVenta,
        tiempoEstimado: form.tiempoEstimado === "" ? 0 : form.tiempoEstimado,
        detalles: form.detalles.map((d) => ({
          idComponente: d.idComponente,
          cantidad: d.cantidad === "" ? 0 : d.cantidad,
        })),
      };
      let id = articuloEditandoId;
      if (modoEdicion && articuloEditandoId !== null) {
        await actualizarProducto(articuloEditandoId, datos);
      } else {
        id = await agregarProducto(datos);
      }
      // "¿Desea publicarlo en el catálogo?": un alta nace activa; solo se cambia si hace falta.
      if (id != null && publicar !== activoOriginal) {
        await cambiarActivoProducto(id, publicar);
      }
      recargar();
      setMostrarModal(false);
      setAvisoGuardado("Se ha guardado con éxito");
    } catch (error) {
      setErrorGuardado(mensajeDeError(error));
      setAvisoGuardado("Ha ocurrido un error, y no se pudo guardar");
    } finally {
      setGuardando(false);
    }
  };

  // Eliminar con el diálogo de confirmación del enunciado (historia #18.4).
  const [aEliminar, setAEliminar] = useState<ArticuloManufacturadoModel | null>(null);
  const confirmarEliminar = async () => {
    if (aEliminar?.id == null) return;
    try {
      await eliminarProducto(aEliminar.id);
      recargar();
      setAvisoGuardado(`Se eliminó "${aEliminar.denominacion}"`);
    } catch (error) {
      alert(`No se pudo eliminar el producto: ${mensajeDeError(error)}`);
    } finally {
      setAEliminar(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderAdmin />
      <div className="flex flex-1 overflow-auto">
        <SideBar />
        <main className="flex-1 min-w-0 py-10 px-6 lg:px-8 pb-10 bg-gray-100">
          <div className="flex justify-between items-center pb-4">
            <h1 className="text-2xl font-semibold">Productos</h1>
            <Boton
              tipo="button"
              textoBoton="Añadir"
              onClick={abrirModalAgregar}
              estiloBoton="border rounded-md py-2 px-8 font-semibold text-sm bg-mostaza text-carbon hover:bg-amber-300 transition"
            />
          </div>

          <input
            type="text"
            placeholder="Buscar por denominación..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full max-w-sm mb-4 border rounded-md px-3 py-2 text-sm"
          />

          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

          <div className="overflow-x-auto rounded-lg shadow bg-white">
            <table className="min-w-full text-sm text-gray-700">
              <thead className="bg-gray-200 text-gray-700 font-semibold">
                <tr>
                  <th className="px-3 py-3 text-left">Foto</th>
                  <EncabezadoOrdenable campo="nombre" etiqueta="Denominación" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} relleno="px-3" />
                  <th className="px-3 py-3 text-left">Descripción</th>
                  <EncabezadoOrdenable campo="precioVenta" etiqueta="Precio" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} relleno="px-3" />
                  <th className="px-3 py-3 text-left">Tiempo (min)</th>
                  <th className="px-3 py-3 text-left">Disponibilidad</th>
                  <th className="px-3 py-3 text-left">Estado</th>
                  <th className="px-3 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cargando && (
                  <tr>
                    <td colSpan={8} className="text-center p-4 text-gray-500">
                      Cargando...
                    </td>
                  </tr>
                )}
                {productos.map((articulo) => (
                  <tr
                    key={articulo.id}
                    onClick={() => setEnDetalle(articulo)}
                    title="Ver el detalle del producto"
                    className={`border-b cursor-pointer hover:bg-gray-50 ${articulo.activo === false ? "bg-gray-50 text-gray-500" : ""}`}
                  >
                    <td className="px-3 py-2">
                      {urlDeImagen(articulo.imagen) ? (
                        <img
                          src={urlDeImagen(articulo.imagen)!}
                          alt={`Foto de ${articulo.denominacion}`}
                          onError={(e) => (e.currentTarget.style.display = "none")}
                          className="h-10 w-10 object-cover rounded"
                        />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2">{articulo.denominacion}</td>
                    <td className="px-3 py-2">{articulo.descripcion}</td>
                    <td className="px-3 py-2">${articulo.precioVenta}</td>
                    <td className="px-3 py-2">{articulo.tiempoEstimado}</td>
                    <td className="px-3 py-2">
                      {/* Color del peor ingrediente de la receta; sin receta no controla stock. */}
                      <IndicadorDisponibilidad nivel={articulo.nivelStock} sinReceta />
                    </td>
                    <td className="px-3 py-2">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${articulo.activo !== false ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>
                        {articulo.activo !== false ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap space-x-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="cursor-pointer bg-gray-600 hover:bg-gray-700 text-white px-2 py-1.5 text-[13px] rounded whitespace-nowrap"
                        onClick={() => setEnDetalle(articulo)}
                      >
                        Ver
                      </button>
                      <button
                        className="cursor-pointer bg-blue-500 hover:bg-blue-600 text-white px-2 py-1.5 text-[13px] rounded"
                        onClick={() => abrirModalEditar(articulo)}
                      >
                        Editar
                      </button>
                      <BotonActivacion
                        nombre={articulo.denominacion}
                        activo={articulo.activo !== false}
                        cambiar={(activar) => cambiarActivoProducto(articulo.id!, activar)}
                        onListo={recargar}
                      />
                      <button
                        className="cursor-pointer bg-red-500 hover:bg-red-600 text-white px-2 py-1.5 text-[13px] rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => setAEliminar(articulo)}
                        disabled={!esAdmin}
                        title={esAdmin ? undefined : "Solo el administrador puede eliminar productos"}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {!cargando && productos.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center p-4 text-gray-500">
                      No hay productos que coincidan con la búsqueda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {datos && (
              <Paginador
                pagina={pagina}
                totalPaginas={datos.totalPaginas}
                totalElementos={datos.totalElementos}
                tamanio={datos.tamanio}
                onCambiarPagina={setPagina}
              />
            )}
          </div>

          <Modal
            isOpen={mostrarModal}
            onClose={() => setMostrarModal(false)}
            titulo={modoEdicion ? "Editar Catálogo" : "Añadir Catálogo"}
            className="max-w-2xl w-full"
          >
            <AsistentePasos
              edicion={modoEdicion}
              guardando={guardando}
              onGuardar={handleGuardar}
              pasos={[
                {
                  titulo: "Información básica",
                  faltante: !form.denominacion.trim()
                    ? "el título"
                    : form.precioVenta === "" || form.precioVenta <= 0
                      ? "un precio de venta mayor a 0"
                      : form.tiempoEstimado === "" || form.tiempoEstimado <= 0
                        ? "el tiempo estimado"
                        : !form.descripcion.trim()
                          ? "la descripción"
                          : null,
                  contenido: (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <label className="flex flex-col gap-1 md:col-span-2">
                        <span className="text-xs text-gray-500">Título *</span>
                        <input name="denominacion" value={form.denominacion} onChange={handleInputChange} placeholder="Ej: Porktor doble" className="border px-2 py-1.5 rounded" />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Precio de venta *</span>
                        <InputNumerico name="precioVenta" value={form.precioVenta} onChange={(valor) => setForm((prev) => ({ ...prev, precioVenta: valor }))} className="border px-2 py-1.5 rounded" />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Tiempo estimado (min) *</span>
                        <InputNumerico name="tiempoEstimado" decimales={false} value={form.tiempoEstimado} onChange={(valor) => setForm((prev) => ({ ...prev, tiempoEstimado: valor }))} className="border px-2 py-1.5 rounded" />
                      </label>
                      <label className="flex flex-col gap-1 md:col-span-2">
                        <span className="text-xs text-gray-500">Descripción *</span>
                        <textarea name="descripcion" value={form.descripcion} onChange={handleInputChange} rows={2} placeholder="Ej: Doble medallón de cerdo con queso" className="border px-2 py-1.5 rounded" />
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
                        setArchivoNuevo(archivo);
                        setVistaPrevia(URL.createObjectURL(archivo));
                      }}
                      onUrl={(url) => {
                        limpiarFotoElegida();
                        setForm((prev) => ({ ...prev, imagenUrl: url }));
                      }}
                      onQuitar={handleQuitarFoto}
                    />
                  ),
                },
                {
                  titulo: "Especifica las categorías",
                  faltante: idPrincipal === "" ? "elegir la categoría principal" : null,
                  contenido: (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Categoría principal *</span>
                        <select value={idPrincipal} onChange={(e) => elegirPrincipal(e.target.value === "" ? "" : Number(e.target.value))} className="border px-2 py-1.5 rounded">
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
                          value={form.categoria && form.categoria.id !== idPrincipal ? form.categoria.id : ""}
                          onChange={(e) => elegirSubcategoria(e.target.value === "" ? "" : Number(e.target.value))}
                          disabled={subcategorias.length === 0}
                          className="border px-2 py-1.5 rounded disabled:bg-gray-100"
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
                  titulo: "Especifica los detalles",
                  faltante: form.detalles.some((d) => d.cantidad === "" || d.cantidad <= 0)
                    ? "una cantidad mayor a 0 en cada ingrediente"
                    : !form.preparacion.trim()
                      ? "la preparación"
                      : null,
                  contenido: (
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-xs text-gray-500">Ingredientes (se descuentan del stock en cada venta)</span>
                        <div className="relative mt-1">
                          <input
                            value={busquedaIngrediente}
                            onChange={(e) => setBusquedaIngrediente(e.target.value)}
                            placeholder="Buscar insumo o semielaborado para agregar..."
                            className="border px-2 py-1.5 rounded w-full"
                          />
                          {busquedaIngrediente.trim() && (
                            <div className="absolute z-10 mt-1 w-full max-h-48 overflow-y-auto bg-white border rounded shadow">
                              {buscandoIngrediente && <p className="text-xs text-gray-500 px-2 py-1">Buscando...</p>}
                              {!buscandoIngrediente && resultadosIngrediente.length === 0 && <p className="text-xs text-gray-500 px-2 py-1">Sin resultados.</p>}
                              {resultadosIngrediente.map((item) => (
                                <button
                                  type="button"
                                  key={`${item.esSemielaborado ? "semi" : "insumo"}-${item.id}`}
                                  onClick={() => agregarIngrediente(item)}
                                  className="cursor-pointer w-full text-left px-2 py-1 hover:bg-gray-100 flex justify-between"
                                >
                                  <span>{item.denominacion}</span>
                                  <span className="text-xs text-gray-400">{item.esSemielaborado ? "Semielaborado" : "Insumo"}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        {form.detalles.length === 0 ? (
                          <p className="text-xs text-gray-500 mt-2">Sin ingredientes cargados, vender este producto no descuenta stock.</p>
                        ) : (
                          <table className="w-full mt-2">
                            <thead>
                              <tr className="text-left text-xs text-gray-500">
                                <th className="pb-1 font-normal">Producto *</th>
                                <th className="pb-1 font-normal">Cantidad *</th>
                                <th />
                              </tr>
                            </thead>
                            <tbody>
                              {form.detalles.map((d) => (
                                <tr key={d.idComponente} className="border-t">
                                  <td className="py-1">
                                    {d.nombreComponente} <span className="text-xs text-gray-400">({d.esSemielaborado ? "Semielaborado" : "Insumo"})</span>
                                  </td>
                                  <td className="py-1 w-24">
                                    <InputNumerico value={d.cantidad} onChange={(valor) => cambiarCantidadIngrediente(d.idComponente, valor)} className="border px-2 py-1 rounded w-full" />
                                  </td>
                                  <td className="py-1 text-right">
                                    <button type="button" onClick={() => quitarIngrediente(d.idComponente)} className="text-red-600 hover:text-red-800 text-xs">
                                      Quitar
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs text-gray-500">Preparación *</span>
                        <textarea name="preparacion" value={form.preparacion} onChange={handleInputChange} rows={3} placeholder="Ej: 2 medallones de carne a la plancha..." className="border px-2 py-1.5 rounded" />
                      </label>
                    </div>
                  ),
                },
                {
                  titulo: "Confirmar",
                  faltante: null,
                  contenido: (
                    <div className="space-y-3 text-sm">
                      {/* Vista previa de la tarjeta tal como la ve el cliente en el catálogo. */}
                      <div className="w-60 rounded-xl border border-gray-200 overflow-hidden shadow-sm bg-white">
                        <div className="relative h-32 bg-gray-200">
                          {fotoMostrada && <img src={fotoMostrada} alt="" className="h-full w-full object-cover" />}
                          {form.tiempoEstimado !== "" && (
                            <span className="absolute left-2 bottom-2 bg-white/90 rounded-full px-2 py-0.5 text-xs">{form.tiempoEstimado} min</span>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="font-semibold">{form.denominacion || "Título del plato"}</p>
                          <p className="text-gray-700">${form.precioVenta === "" ? 0 : form.precioVenta.toLocaleString("es-AR")}</p>
                          <p className="text-xs text-gray-500">
                            {[principales.find((c) => c.id === idPrincipal)?.denominacion, form.categoria && form.categoria.id !== idPrincipal ? form.categoria.denominacion : null]
                              .filter(Boolean)
                              .join(" › ")}
                          </p>
                        </div>
                      </div>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={publicar} onChange={(e) => setPublicar(e.target.checked)} className="w-4 h-4" />
                        ¿Desea publicarlo en el catálogo?
                        <span className="text-xs text-gray-500">(si no, queda desactivado y no aparece en el menú)</span>
                      </label>
                      {errorGuardado && (
                        <p role="alert" className="rounded-md bg-red-50 border border-red-300 text-red-700 px-3 py-2">
                          No se pudo guardar el producto: {errorGuardado}
                        </p>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </Modal>
        </main>
      </div>
      {enDetalle?.id != null && (
        <DetalleProductoAdmin
          id={enDetalle.id}
          onClose={() => setEnDetalle(null)}
          onEditar={() => {
            const articulo = enDetalle;
            setEnDetalle(null);
            abrirModalEditar(articulo);
          }}
        />
      )}
      {aEliminar && (
        <DialogoConfirmar titulo={`¿Eliminar el producto "${aEliminar.denominacion}"?`} onConfirmar={confirmarEliminar} onCancelar={() => setAEliminar(null)}>
          Deja de aparecer en el catálogo y en esta tabla.
        </DialogoConfirmar>
      )}
      <SnackBar mensaje={avisoGuardado} onCerrar={cerrarAvisoGuardado} />
    </div>
  );
};

export default ArticuloManufacturados;
