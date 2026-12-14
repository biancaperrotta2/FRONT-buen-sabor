import { apiFetchJson } from "../api/client";
import type { TipoCategoria } from "../classes/CategoriaClass";
import { construirQueryTabla, type PageResponse, type ParametrosTabla } from "./paginacion";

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

// Función para listar categorias admin
export function listarCategoriasAdmin(params: ParametrosTabla, tipo: TipoCategoria | null): Promise<PageResponse<CategoriaAdmin>> {
  const filtro = tipo ? `&tipo=${tipo}` : "";
  return apiFetchJson<PageResponse<CategoriaAdmin>>(`/categoria/admin?${construirQueryTabla(params)}${filtro}`);
}

// Función para crear categoria
export function crearCategoria(datos: CategoriaRequestApi): Promise<{ id: number }> {
  return apiFetchJson(`/categoria/crear`, { method: "POST", body: JSON.stringify(datos) });
}

// Función para actualizar categoria
export function actualizarCategoria(id: number, datos: CategoriaRequestApi): Promise<{ id: number }> {
  return apiFetchJson(`/categoria/${id}`, { method: "PUT", body: JSON.stringify(datos) });
}

// Función para eliminar categoria
export function eliminarCategoria(id: number): Promise<void> {
  return apiFetchJson(`/categoria/${id}`, { method: "DELETE" });
}
