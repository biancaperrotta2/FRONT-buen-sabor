import { apiFetch, apiFetchJson } from "../api/client";
import { construirQueryTabla, type PageResponse, type ParametrosTabla } from "./paginacion";
import type { EstadoPagoApi, EstadoPedidoApi, FormaPagoApi, ItemCocina, TipoEnvioApi } from "./pedidoService";

export interface PedidoFila {
  id: number;
  fechaPedido: string;
  horaEstimadaFinalizacion: string;
  cliente: string | null;
  tipoEnvio: TipoEnvioApi;
  estado: EstadoPedidoApi;
  estadoPago: EstadoPagoApi;
  formaPago: FormaPagoApi;
  total: number;
  productos: string[];
  aclaraciones: string | null;
  estadosPermitidos: EstadoPedidoApi[];
}

export interface PedidoGestion {
  id: number;
  fechaPedido: string;
  horaEstimadaFinalizacion: string;
  estado: EstadoPedidoApi;
  estadoPago: EstadoPagoApi;
  formaPago: FormaPagoApi;
  tipoEnvio: TipoEnvioApi;
  total: number;
  gastosEnvio: number | null;
  descuento: number | null;
  direccionEnvio: string | null;
  latitudEntrega: number | null;
  longitudEntrega: number | null;
  cliente: { nombre: string; email: string | null; telefono: string | null } | null;
  repartidor: { nombre: string; telefono: string | null } | null;
  historial: { estado: EstadoPedidoApi; fecha: string; usuario: string }[];
  pago: { transaccion: string | null; metodo: string; monto: number; fecha: string | null };
  aclaraciones: string | null;
  items: (ItemCocina & { imagenUrl: string | null })[];
  idFactura: number | null;
  motivoCancelacion: string | null;
  reintegroPendiente: boolean | null;
  estadosPermitidos: EstadoPedidoApi[];
}

// Función para listar ordenes
export function listarOrdenes(params: ParametrosTabla, estado: EstadoPedidoApi | ""): Promise<PageResponse<PedidoFila>> {
  const filtro = estado ? `&estado=${estado}` : "";
  return apiFetchJson(`/pedidos/gestion?${construirQueryTabla(params)}${filtro}`);
}

// Función para listar cocina tabla
export function listarCocinaTabla(params: ParametrosTabla): Promise<PageResponse<PedidoFila>> {
  return apiFetchJson(`/pedidos/cocina/tabla?${construirQueryTabla(params)}`);
}

// Función para obtener gestion
export function obtenerGestion(idPedido: number): Promise<PedidoGestion> {
  return apiFetchJson(`/pedidos/${idPedido}/gestion`);
}

// Función para obtener vista previa factura
export async function obtenerVistaPreviaFactura(idFactura: number): Promise<string> {
  const res = await apiFetch(`/facturas/${idFactura}/preview`);
  return res.text();
}
