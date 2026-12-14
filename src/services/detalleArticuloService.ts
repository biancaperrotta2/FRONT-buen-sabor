import { apiFetchJson } from "../api/client";

interface CategoriaDetalle {
  id: number;
  nombre: string;
  categoriaPadre: { id: number; denominacion: string } | null;
}

export interface ProductoDetalle {
  id: number;
  denominacion: string;
  descripcion: string;
  precioVenta: number | null;
  precioCosto: number | null;
  ganancia: number | null;
  categoria: CategoriaDetalle | null;
  imagenes: { url: string }[];
  detalles: {
    cantidad: number;
    idComponente: number;
    nombreComponente: string;
    unidadComponente: string | null;
    costoUnitarioComponente: number | null;
  }[];
  disponible: boolean | null;
  fechaModificacion: string | null;
  nivelStock: "SUFICIENTE" | "ULTIMAS" | "AGOTADO" | null;
}

export interface InsumoDetalle {
  id: number;
  denominacion: string;
  precioCompra: number | null;
  precioVenta: number | null;
  stockActual: number | null;
  stockMinimo: number | null;
  stockMaximo: number | null;
  esParaElaborar: boolean | null;
  categoria: CategoriaDetalle | null;
  unidadMedida: { denominacion: string; abreviatura: string } | null;
  imagenUrl: string | null;
  nivelStock: "SUFICIENTE" | "ULTIMAS" | "AGOTADO" | null;
  fechaModificacion: string | null;
}

// Función para obtener producto detalle
export function obtenerProductoDetalle(id: number): Promise<ProductoDetalle> {
  return apiFetchJson(`/articulo-manufacturado/${id}`);
}

// Función para obtener insumo detalle
export function obtenerInsumoDetalle(id: number): Promise<InsumoDetalle> {
  return apiFetchJson(`/insumos/${id}`);
}

export interface ExistenciaInsumo {
  id: number;
  fechaCompra: string;
  cantidad: number;
  costoUnitario: number;
  costoTotal: number;
  fechaVencimiento: string;
  vencida: boolean;
}

export interface ExistenciaInsumoDatos {
  fechaCompra: string;
  cantidad: number;
  costoUnitario: number;
  fechaVencimiento: string;
}

// Función para listar existencias insumo
export function listarExistenciasInsumo(idInsumo: number): Promise<ExistenciaInsumo[]> {
  return apiFetchJson(`/insumos/${idInsumo}/existencias`);
}

// Función para crear existencia insumo
export function crearExistenciaInsumo(idInsumo: number, datos: ExistenciaInsumoDatos): Promise<ExistenciaInsumo> {
  return apiFetchJson(`/insumos/${idInsumo}/existencias`, { method: "POST", body: JSON.stringify(datos) });
}

// Función para editar existencia insumo
export function editarExistenciaInsumo(idExistencia: number, datos: ExistenciaInsumoDatos): Promise<ExistenciaInsumo> {
  return apiFetchJson(`/insumos/existencias/${idExistencia}`, { method: "PUT", body: JSON.stringify(datos) });
}

// Función para eliminar existencia insumo
export function eliminarExistenciaInsumo(idExistencia: number): Promise<void> {
  return apiFetchJson(`/insumos/existencias/${idExistencia}`, { method: "DELETE" });
}
