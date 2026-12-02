import { apiFetchJson } from "../api/client";
import type { TipoCategoria } from "../classes/CategoriaClass";
import { construirQueryTabla, type PageResponse, type ParametrosTabla } from "./paginacion";

// Fila de la tabla Categorías (historia #29): la categoría principal con sus subcategorías y
// cuántos artículos tiene (ella y sus subcategorías).
export interface SubcategoriaAdmin {
  id: number;
  denominacion: string;
  cantidadArticulos: number;
}

export interface CategoriaAdmin {
  id: number;
  denominacion: string;
  tipo: TipoCategoria;
  publico: boolean;
  imagenUrl: string | null;
  cantidadArticulos: number;
  subcategorias: SubcategoriaAdmin[];
}

export interface CategoriaRequestApi {
  denominacion: string;
  idCategoriaPadre: number | null;
  tipo?: TipoCategoria | null;
  publico?: boolean | null;
  imagenUrl?: string | null;
}

// Para la tabla de admin (búsqueda + filtro por tipo + paginado + orden). No confundir con
// /categoria/all, que trae la lista completa sin paginar para los <select> de los formularios.
export function listarCategoriasAdmin(params: ParametrosTabla, tipo: TipoCategoria | null): Promise<PageResponse<CategoriaAdmin>> {
  const filtro = tipo ? `&tipo=${tipo}` : "";
  return apiFetchJson<PageResponse<CategoriaAdmin>>(`/categoria/admin?${construirQueryTabla(params)}${filtro}`);
}

export function crearCategoria(datos: CategoriaRequestApi): Promise<{ id: number }> {
  return apiFetchJson(`/categoria/crear`, { method: "POST", body: JSON.stringify(datos) });
}

export function actualizarCategoria(id: number, datos: CategoriaRequestApi): Promise<{ id: number }> {
  return apiFetchJson(`/categoria/${id}`, { method: "PUT", body: JSON.stringify(datos) });
}

export function eliminarCategoria(id: number): Promise<void> {
  return apiFetchJson(`/categoria/${id}`, { method: "DELETE" });
}
