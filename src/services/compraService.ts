import { apiFetchJson } from "../api/client";

export interface ItemCompra {
  existenciaId: number;
  insumoId: number;
  insumo: string;
  unidad: string | null;
  cantidad: number;
  costoUnitario: number;
  costoTotal: number;
  fechaVencimiento: string;
}

export interface Compra {
  id: number;
  fecha: string;
  proveedor: string | null;
  observaciones: string | null;
  fechaRegistro: string;
  registradaPor: string | null;
  total: number;
  items: ItemCompra[];
}

export interface NuevaCompra {
  fecha: string;
  proveedor: string;
  observaciones: string;
  items: { insumoId: number; cantidad: number; costoUnitario: number; fechaVencimiento: string }[];
}

export interface InsumoParaCompra {
  id: number;
  denominacion: string;
  unidad: string;
  precioCompra: number | null;
}

// Función para listar compras
export function listarCompras(): Promise<Compra[]> {
  return apiFetchJson<Compra[]>("/compras");
}

// Función para registrar compra
export function registrarCompra(compra: NuevaCompra): Promise<Compra> {
  return apiFetchJson<Compra>("/compras", { method: "POST", body: JSON.stringify(compra) });
}

interface InsumoFila {
  id: number;
  denominacion: string;
  precioCompra: number | null;
  unidadMedida: { abreviatura: string | null; denominacion: string | null } | null;
}

export async function insumosParaCompra(): Promise<InsumoParaCompra[]> {
  const lista = await apiFetchJson<InsumoFila[]>("/insumos/activos");
  return lista
    .map((i) => ({
      id: i.id,
      denominacion: i.denominacion,
      unidad: i.unidadMedida?.abreviatura ?? i.unidadMedida?.denominacion ?? "",
      precioCompra: i.precioCompra,
    }))
    .sort((a, b) => a.denominacion.localeCompare(b.denominacion, "es"));
}
