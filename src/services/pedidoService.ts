import { apiFetchJson } from "../api/client";

export type TipoEnvioApi = "DELIVERY" | "TAKE_AWAY";
export type FormaPagoApi = "EFECTIVO" | "MERCADO_PAGO" | "CRIPTO";

export interface Domicilio {
  id: number;
  alias: string | null;
  calle: string;
  numero: string;
  piso: string | null;
  departamento: string | null;
  localidad: string | null;
  idCiudad: number | null;
  ciudad: string;
  aclaraciones: string | null;
  latitud: number | null;
  longitud: number | null;
  costoEnvio: number;
}

export interface Ciudad {
  id: number;
  nombre: string;
  idProvincia: number;
  costoEnvio: number;
}

export interface NuevoDomicilio {
  calle: string;
  numero: string;
  piso?: string;
  nroDepto?: string;
  idCiudad: number;
  localidad?: string;
  aclaraciones?: string;
  alias: string;
  latitud: number;
  longitud: number;
}

export function misDomicilios(): Promise<Domicilio[]> {
  return apiFetchJson<Domicilio[]>("/clientes/me/domicilios");
}

// Función para agregar domicilio
export function agregarDomicilio(data: NuevoDomicilio): Promise<Domicilio> {
  return apiFetchJson<Domicilio>("/clientes/me/domicilios", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Función para editar domicilio
export function editarDomicilio(id: number, data: NuevoDomicilio): Promise<Domicilio> {
  return apiFetchJson<Domicilio>(`/clientes/me/domicilios/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// Función para eliminar domicilio
export function eliminarDomicilio(id: number): Promise<void> {
  return apiFetchJson<void>(`/clientes/me/domicilios/${id}`, { method: "DELETE" });
}

// Función para listar ciudades
export function listarCiudades(): Promise<Ciudad[]> {
  return apiFetchJson<Ciudad[]>("/ciudades/all");
}

export interface ItemCarritoLocal {
  idArticulo: number;
  cantidad: number;
}

export async function sincronizarCarrito(items: ItemCarritoLocal[]): Promise<void> {
  await apiFetchJson("/carrito", { method: "DELETE" });
  for (const item of items) {
    await apiFetchJson("/carrito/items", {
      method: "POST",
      body: JSON.stringify({ idArticulo: item.idArticulo, cantidad: item.cantidad }),
    });
  }
}

export interface PedidoRequestApi {
  tipoEnvio: TipoEnvioApi;
  formaPago: FormaPagoApi;
  idDomicilio?: number | null;
  aclaracionDomicilio?: string;
  aclaraciones?: string;
}

export interface PedidoCreado {
  id: number;
  estadoPedido: string;
  estadoPago: string;
  fechaPedido: string;
  tipoEnvio: TipoEnvioApi;
  formaPago: FormaPagoApi;
  domicilioSnapshot: string;
  horaEstimadaFinalizacion: string;
  costoTotal: number;
  gastosEnvio: number | null;
  descuento: number | null;
  total: number;
  detallePedidos: { nombreArticulo: string | null; cantidad: number; subtotal: number }[];
}

export interface Estimacion {
  horaEstimada: string;
  minutos: number;
}

// Función para estimar hora
export function estimarHora(
  tipoEnvio: TipoEnvioApi,
  items: { idArticulo: number; cantidad: number }[]
): Promise<Estimacion> {
  return apiFetchJson<Estimacion>("/pedidos/estimacion", {
    method: "POST",
    body: JSON.stringify({ tipoEnvio, items }),
  });
}

// Función para crear pedido
export function crearPedido(request: PedidoRequestApi): Promise<PedidoCreado> {
  return apiFetchJson<PedidoCreado>("/pedidos", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export interface PagoCripto {
  idPedido: number;
  urlPago: string;
  montoUsd: number;
  cotizacionUsd: number;
}

// Función para crear pago cripto
export function crearPagoCripto(idPedido: number): Promise<PagoCripto> {
  return apiFetchJson<PagoCripto>(`/pedidos/${idPedido}/pago/cripto`, { method: "POST" });
}

export type MonedaCripto = "BTC" | "ETH" | "USDT" | "USDC";

export interface OrdenCriptoSimulada {
  id: number;
  idPedido: number;
  montoUsd: number;
  estado: "new" | "paid" | "expired" | "canceled";
  moneda: MonedaCripto | null;
  successUrl: string;
  cancelUrl: string;
}

// Función para obtener orden cripto simulada
export function obtenerOrdenCriptoSimulada(id: number): Promise<OrdenCriptoSimulada> {
  return apiFetchJson<OrdenCriptoSimulada>(`/pagos-cripto-simulado/${id}`);
}

export function simularPagoCripto(id: number, moneda: MonedaCripto): Promise<OrdenCriptoSimulada> {
  return apiFetchJson<OrdenCriptoSimulada>(`/pagos-cripto-simulado/${id}/pagar`, {
    method: "POST",
    body: JSON.stringify({ moneda }),
  });
}

export function simularVencimientoCripto(id: number): Promise<OrdenCriptoSimulada> {
  return apiFetchJson<OrdenCriptoSimulada>(`/pagos-cripto-simulado/${id}/vencer`, { method: "POST" });
}

export interface PreferenciaPago {
  preferenceId: string;
  initPoint: string;
  sandboxInitPoint: string;
}

// Función para crear preferencia pago
export function crearPreferenciaPago(idPedido: number): Promise<PreferenciaPago> {
  return apiFetchJson<PreferenciaPago>(`/pedidos/${idPedido}/pago/preferencia`, {
    method: "POST",
  });
}

export type EstadoPedidoApi =
  | "PENDIENTE"
  | "EN_PROCESO"
  | "DEMORADO"
  | "PREPARADO"
  | "EN_CAMINO"
  | "ENTREGADO"
  | "CANCELADO";

export type EstadoPagoApi = "PENDIENTE" | "PAGADO" | "RECHAZADO" | "REINTEGRADO";

export interface DetallePedidoResumen {
  articuloManufacturado: { id: number; denominacion: string } | null;
  nombreArticulo: string | null;
  idArticulo: number | null;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoResumen {
  id: number;
  estadoPedido: EstadoPedidoApi;
  estadoPago: EstadoPagoApi;
  horaEstimadaFinalizacion: string;
  fechaPedido: string;
  tipoEnvio: TipoEnvioApi;
  formaPago: FormaPagoApi;
  domicilioSnapshot: string;
  total: number;
  gastosEnvio: number | null;
  descuento: number | null;
  aclaraciones: string | null;
  idFactura: number | null;
  motivoCancelacion: string | null;
  reintegroPendiente: boolean | null;
  avisoCancelacionPendiente: boolean | null;
  detalles: DetallePedidoResumen[];
}

export function misPedidos(): Promise<PedidoResumen[]> {
  return apiFetchJson<PedidoResumen[]>("/pedidos/mios");
}

export interface PedidoEntrega {
  id: number;
  estadoPedido: EstadoPedidoApi;
  domicilioSnapshot: string;
  aclaracionDomicilio: string | null;
  total: number;
  formaPago: FormaPagoApi;
  estadoPago: EstadoPagoApi;
  horaEstimadaFinalizacion: string;
  nombreCliente: string | null;
  telefonoCliente: string | null;
  latitud: number | null;
  longitud: number | null;
  items: ItemCocina[];
}

export function pedidosDisponiblesEnvio(): Promise<PedidoEntrega[]> {
  return apiFetchJson<PedidoEntrega[]>("/pedidos/disponibles-envio");
}

export function misEntregas(): Promise<PedidoEntrega[]> {
  return apiFetchJson<PedidoEntrega[]>("/pedidos/mis-entregas");
}

// Función para marcar aviso cancelacion visto
export function marcarAvisoCancelacionVisto(idPedido: number): Promise<void> {
  return apiFetchJson<void>(`/pedidos/${idPedido}/aviso-cancelacion/visto`, { method: "PATCH" });
}

// Función para tomar pedido
export function tomarPedido(idPedido: number): Promise<PedidoEntrega> {
  return apiFetchJson<PedidoEntrega>(`/pedidos/${idPedido}/tomar`, { method: "PATCH" });
}

// Función para marcar entregado
export function marcarEntregado(idPedido: number): Promise<PedidoEntrega> {
  return apiFetchJson<PedidoEntrega>(`/pedidos/${idPedido}/entregar`, { method: "PATCH" });
}

// Función para confirmar cobro efectivo
export function confirmarCobroEfectivo(idPedido: number): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/pago/confirmar`, { method: "PATCH" });
}

export interface VerificacionPago {
  idPedido: number;
  estadoPago: EstadoPagoApi;
  pagoEncontrado: boolean;
}

// Función para verificar pago Mercado Pago
export function verificarPagoMercadoPago(idPedido: number): Promise<VerificacionPago> {
  return apiFetchJson<VerificacionPago>(`/pedidos/${idPedido}/pago/verificar`, { method: "POST" });
}

export interface ItemCocina {
  nombre: string;
  cantidad: number;
  preparacion: string | null;
  incluye: ItemCocina[];
}

export interface PedidoCocina {
  id: number;
  cliente: { id: number; nombre: string; apellido: string } | null;
  horaEstimadaFinalizacion: string;
  tipoEnvio: TipoEnvioApi;
  estadoPedido: EstadoPedidoApi;
  aclaraciones: string | null;
  items: ItemCocina[];
}

export function pedidosParaCocina(): Promise<PedidoCocina[]> {
  return apiFetchJson<PedidoCocina[]>("/pedidos/cocina");
}

// Función para cambiar estado pedido
export function cambiarEstadoPedido(
  idPedido: number,
  nuevoEstado: EstadoPedidoApi
): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/estado`, {
    method: "PUT",
    body: JSON.stringify({ nuevoEstado }),
  });
}

export interface PedidoCaja {
  id: number;
  cliente: { id: number; nombre: string; apellido: string } | null;
  estadoPedido: EstadoPedidoApi;
  tipoEnvio: TipoEnvioApi;
  formaPago: FormaPagoApi;
  estadoPago: EstadoPagoApi;
  total: number;
  horaEstimadaFinalizacion: string;
  aclaraciones: string | null;
}

// Función para rechazar pedido
export function rechazarPedido(idPedido: number, motivo: string, reintegroManual = false): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/rechazar`, {
    method: "PATCH",
    body: JSON.stringify({ motivo, reintegroManual }),
  });
}

export function reintegrosPendientes(): Promise<PedidoCaja[]> {
  return apiFetchJson<PedidoCaja[]>("/pedidos/reintegros-pendientes");
}

// Función para marcar reintegrado
export function marcarReintegrado(idPedido: number): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/reintegro-manual`, { method: "PATCH" });
}

export function pedidosPendientes(): Promise<PedidoCaja[]> {
  return apiFetchJson<PedidoCaja[]>("/pedidos/pendientes");
}

export function pedidosParaEntregarEnLocal(): Promise<PedidoCaja[]> {
  return apiFetchJson<PedidoCaja[]>("/pedidos/para-entregar");
}
