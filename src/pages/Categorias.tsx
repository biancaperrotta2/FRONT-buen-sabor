import { useCallback, useRef, useState } from "react";
import SnackBar from "../components/SnackBar";
import HeaderAdmin from "../components/HeaderAdmin";
import SideBar from "../components/SideBar";
import { Modal } from "../components/Modal";
import EncabezadoOrdenable from "../components/EncabezadoOrdenable";
import Paginador from "../components/Paginador";
import DialogoCategoria from "../components/DialogoCategoria";
import { useCategoria } from "../context/CategoriaContext";
import { NOMBRE_TIPO_CATEGORIA, type TipoCategoria } from "../classes/CategoriaClass";
import { useTablaServidor } from "../hooks/useTablaServidor";
import {
  actualizarCategoria,
  eliminarCategoria,
  listarCategoriasAdmin,
  type CategoriaAdmin,
} from "../services/categoriaService";
import { mensajeDeError } from "../api/client";

// Tipos que siguen usando otros formularios (Insumo, contexto de categorías).
export interface CategoriaDto {
  id?: number;
  denominacion: string;
  categoriaPadreId: number | null;
  tipo?: TipoCategoria;
}

export interface CategoriaPadreDto {
  id?: number;
  denominacion: string;
}

const COLOR_TIPO: Record<TipoCategoria, string> = {
  PRODUCTO: "bg-green-100 text-green-800",
  SEMIELABORADO: "bg-purple-100 text-purple-800",
  INSUMO: "bg-amber-100 text-amber-800",
};

const Icono = ({ url, tamanio = "w-9 h-9" }: { url: string | null; tamanio?: string }) =>
  url ? (
    <img src={url} alt="" className={`${tamanio} rounded-full object-cover border border-gray-200`} />
  ) : (
    <span className={`${tamanio} rounded-full bg-gray-300 inline-block`} aria-hidden="true" />
  );

const Publica = ({ c }: { c: CategoriaAdmin }) =>
  c.tipo !== "PRODUCTO" ? (
    <span className="text-xs text-gray-400" title="Solo las categorías del catálogo se muestran al cliente">
      No aplica
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <span className={`w-2.5 h-2.5 rounded-full ${c.publico ? "bg-green-500" : "bg-gray-400"}`} aria-hidden="true" />
      {c.publico ? "Pública" : "Privada"}
    </span>
  );

// Página Categorías (historia #29, figura 68): filtro por tipo, búsqueda, orden, paginado, ícono
// y si es pública. Clic en la fila (o "Ver detalle") abre el detalle.
export const Categorias = () => {
  const { cargarCategorias } = useCategoria();
  const [tipo, setTipo] = useState<TipoCategoria | null>(null);
  const tipoRef = useRef<TipoCategoria | null>(null);
  const traer = useCallback((params: Parameters<typeof listarCategoriasAdmin>[0]) => listarCategoriasAdmin(params, tipoRef.current), []);
  const { busqueda, setBusqueda, pagina, setPagina, ordenarPor, direccion, alClickearColumna, datos, cargando, error: errorCarga, recargar } =
    useTablaServidor<CategoriaAdmin>(traer);

  const [detalle, setDetalle] = useState<CategoriaAdmin | null>(null);
  const [formulario, setFormulario] = useState<{ categoria: CategoriaAdmin | null } | null>(null);
  const [aEliminar, setAEliminar] = useState<CategoriaAdmin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const cambiarTipo = (valor: string) => {
    const nuevo = (valor || null) as TipoCategoria | null;
    tipoRef.current = nuevo;
    setTipo(nuevo);
    setPagina(0);
    recargar();
  };

  // Después de cualquier cambio: la tabla y las listas de categorías de los demás formularios.
  const refrescar = () => {
    recargar();
    cargarCategorias();
  };

  const cambiarPublica = async (c: CategoriaAdmin) => {
    setError(null);
    try {
      await actualizarCategoria(c.id, { denominacion: c.denominacion, idCategoriaPadre: null, tipo: c.tipo, publico: !c.publico, imagenUrl: c.imagenUrl });
      setAviso(c.publico ? `"${c.denominacion}" ya no se muestra en el catálogo` : `"${c.denominacion}" se muestra en el catálogo`);
      refrescar();
    } catch (e) {
      setError(`No se pudo cambiar "${c.denominacion}": ${mensajeDeError(e)}`);
    }
  };

  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    setError(null);
    try {
      await eliminarCategoria(aEliminar.id);
      setAviso(`Se eliminó "${aEliminar.denominacion}"`);
      refrescar();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setAEliminar(null);
    }
  };

  const filas = datos?.contenido ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderAdmin />

      <div className="flex flex-1 overflow-auto">
        <SideBar />

        <main className="flex-1 min-w-0 py-10 px-6 lg:px-8 pb-10 bg-gray-100">
          <h1 className="text-2xl font-semibold pb-4">Categorías</h1>

          {(error || errorCarga) && <p role="alert" className="text-red-600 text-sm mb-4">{error ?? errorCarga}</p>}

          <div className="rounded-lg shadow bg-white">
            <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-4 border-b">
              <label className="sr-only" htmlFor="filtro-tipo">
                Tipo de categoría
              </label>
              <select
                id="filtro-tipo"
                value={tipo ?? ""}
                onChange={(e) => cambiarTipo(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm"
              >
                <option value="">Todas</option>
                <option value="PRODUCTO">Catálogo</option>
                <option value="SEMIELABORADO">Semielaboradas</option>
                <option value="INSUMO">Insumos</option>
              </select>
              <input
                type="search"
                placeholder="Buscar..."
                aria-label="Buscar categorías"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full sm:w-64 border rounded-md px-3 py-2 text-sm"
              />
              <button
                onClick={() => setFormulario({ categoria: null })}
                className="border rounded-md py-2 px-6 font-semibold text-sm bg-mostaza text-carbon hover:bg-amber-300 transition"
              >
                + Añadir
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left">
                <thead className="bg-gray-200 text-gray-700">
                  <tr>
                    <th className="px-6 py-3">Imagen</th>
                    <EncabezadoOrdenable campo="denominacion" etiqueta="Denominación" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                    <EncabezadoOrdenable campo="tipo" etiqueta="Tipo" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                    <th className="px-6 py-3">Subcategorías</th>
                    <EncabezadoOrdenable campo="publico" etiqueta="Público" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                    <th className="px-6 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody className="text-gray-800">
                  {cargando && filas.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-6 text-center text-gray-500">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {!cargando && filas.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-6 text-center text-gray-500">
                        No hay categorías que coincidan con la búsqueda.
                      </td>
                    </tr>
                  )}
                  {filas.map((c) => (
                    <tr key={c.id} className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => setDetalle(c)} title="Ver el detalle de la categoría">
                      <td className="px-6 py-3">
                        <Icono url={c.imagenUrl} />
                      </td>
                      <td className="px-6 py-3 font-medium">{c.denominacion}</td>
                      <td className="px-6 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${COLOR_TIPO[c.tipo]}`}>{NOMBRE_TIPO_CATEGORIA[c.tipo]}</span>
                      </td>
                      <td className="px-6 py-3 text-gray-600">
                        {c.subcategorias.length === 0 ? "—" : c.subcategorias.map((s) => s.denominacion).join(", ")}
                      </td>
                      <td className="px-6 py-3">
                        <Publica c={c} />
                      </td>
                      <td className="px-6 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex flex-nowrap gap-2 whitespace-nowrap">
                          <button className="rounded-md px-3 py-1.5 text-white bg-gray-600 hover:bg-gray-700" onClick={() => setDetalle(c)}>
                            Ver
                          </button>
                          <button className="rounded-md px-3 py-1.5 text-white bg-blue-500 hover:bg-blue-600" onClick={() => setFormulario({ categoria: c })}>
                            Editar
                          </button>
                          {c.tipo === "PRODUCTO" && (
                            <button
                              className="rounded-md px-3 py-1.5 border border-gray-500 hover:bg-gray-100 whitespace-nowrap"
                              onClick={() => cambiarPublica(c)}
                            >
                              {c.publico ? "Ocultar" : "Publicar"}
                            </button>
                          )}
                          <button className="rounded-md px-3 py-1.5 text-white bg-red-500 hover:bg-red-600" onClick={() => setAEliminar(c)}>
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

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
        </main>
      </div>

      {/* Detalle de una categoría (criterio 4). */}
      <Modal isOpen={detalle !== null} onClose={() => setDetalle(null)} titulo="Detalle de la categoría">
        {detalle && (
          <div className="space-y-4 text-sm text-left">
            <div className="flex items-center gap-4">
              <Icono url={detalle.imagenUrl} tamanio="w-16 h-16" />
              <div>
                <p className="text-lg font-semibold">{detalle.denominacion}</p>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${COLOR_TIPO[detalle.tipo]}`}>{NOMBRE_TIPO_CATEGORIA[detalle.tipo]}</span>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-2">
              <dt className="text-gray-500">Público</dt>
              <dd>
                <Publica c={detalle} />
              </dd>
              <dt className="text-gray-500">Artículos</dt>
              <dd>
                {detalle.cantidadArticulos} <span className="text-gray-500">(contando subcategorías)</span>
              </dd>
            </dl>
            <div>
              <p className="text-gray-500 mb-1">Subcategorías</p>
              {detalle.subcategorias.length === 0 ? (
                <p>Sin subcategorías.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {detalle.subcategorias.map((s) => (
                    <li key={s.id} className="bg-gray-200 rounded-full px-3 py-0.5">
                      {s.denominacion} <span className="text-gray-500">({s.cantidadArticulos})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button className="border border-gray-400 rounded-md px-4 py-1.5 hover:bg-gray-100" onClick={() => setDetalle(null)}>
                Cerrar
              </button>
              <button
                className="bg-blue-500 hover:bg-blue-600 text-white rounded-md px-4 py-1.5"
                onClick={() => {
                  setFormulario({ categoria: detalle });
                  setDetalle(null);
                }}
              >
                Editar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {formulario && (
        <DialogoCategoria
          categoria={formulario.categoria}
          onClose={() => {
            setFormulario(null);
            refrescar();
          }}
          onGuardado={(ok) => {
            setAviso(ok ? "Se ha guardado con éxito" : "Ha ocurrido un error, y no se pudo guardar");
            if (ok) {
              setFormulario(null);
              refrescar();
            }
          }}
        />
      )}

      <Modal isOpen={aEliminar !== null} onClose={() => setAEliminar(null)} titulo="Confirmar eliminación">
        <div className="text-center">
          <p className="mb-4">
            ¿Eliminar la categoría <strong>{aEliminar?.denominacion}</strong>
            {aEliminar && aEliminar.subcategorias.length > 0 ? " y sus subcategorías" : ""}?
          </p>
          <div className="flex justify-center gap-4">
            <button className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded" onClick={() => setAEliminar(null)}>
              No
            </button>
            <button className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded" onClick={confirmarEliminar}>
              Sí
            </button>
          </div>
        </div>
      </Modal>

      <SnackBar mensaje={aviso} onCerrar={cerrarAviso} />
    </div>
  );
};

export default Categorias;
