import { apiFetchJson } from "../api/client";

export type TipoEnvioApi = "DELIVERY" | "TAKE_AWAY";
export type FormaPagoApi = "EFECTIVO" | "MERCADO_PAGO" | "CRIPTO";

// Una dirección guardada del cliente ("Mis direcciones", carrito). latitud/longitud = punto que
// marcó en el mapa (null en direcciones cargadas antes de existir el mapa).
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

// Lo que pide el formulario de dirección (figuras 14 y 15).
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

export function agregarDomicilio(data: NuevoDomicilio): Promise<Domicilio> {
  return apiFetchJson<Domicilio>("/clientes/me/domicilios", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function editarDomicilio(id: number, data: NuevoDomicilio): Promise<Domicilio> {
  return apiFetchJson<Domicilio>(`/clientes/me/domicilios/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function eliminarDomicilio(id: number): Promise<void> {
  return apiFetchJson<void>(`/clientes/me/domicilios/${id}`, { method: "DELETE" });
}

export function listarCiudades(): Promise<Ciudad[]> {
  return apiFetchJson<Ciudad[]>("/ciudades/all");
}

export interface ItemCarritoLocal {
  idArticulo: number;
  cantidad: number;
}

// El pedido se arma en el backend a partir del carrito PERSISTIDO del cliente, no del
// estado local en memoria del frontend — hay que sincronizarlos justo antes de crear
// el pedido. Se vacía primero por si había quedado algo de un intento anterior.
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

// Hora estimada para lo que hay en el carrito (misma fórmula que al crear el pedido).
export interface Estimacion {
  horaEstimada: string;
  minutos: number;
}

export function estimarHora(
  tipoEnvio: TipoEnvioApi,
  items: { idArticulo: number; cantidad: number }[]
): Promise<Estimacion> {
  return apiFetchJson<Estimacion>("/pedidos/estimacion", {
    method: "POST",
    body: JSON.stringify({ tipoEnvio, items }),
  });
}

export function crearPedido(request: PedidoRequestApi): Promise<PedidoCreado> {
  return apiFetchJson<PedidoCreado>("/pedidos", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

// Pago con criptomonedas: link a la página de pago (la pasarela simulada o CoinGate) y el total en
// dólares, convertido con una cotización fija configurada en el backend.
export interface PagoCripto {
  idPedido: number;
  urlPago: string;
  montoUsd: number;
  cotizacionUsd: number;
}

export function crearPagoCripto(idPedido: number): Promise<PagoCripto> {
  return apiFetchJson<PagoCripto>(`/pedidos/${idPedido}/pago/cripto`, { method: "POST" });
}

// --- Pasarela cripto simulada (cripto.proveedor=simulado) ---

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
  // Viene para cualquier artículo (plato, promoción o insumo vendido directo).
  nombreArticulo: string | null;
  // Para "Repetir orden": buscar el mismo artículo en el menú de hoy.
  idArticulo: number | null;
  cantidad: number;
  // Precio al que se vendió (subtotal / cantidad), no el de hoy.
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
  // Lo escribe el cajero al rechazar el pedido.
  motivoCancelacion: string | null;
  // Rechazado ya cobrado por Mercado Pago, con la devolución todavía a cargo del local.
  reintegroPendiente: boolean | null;
  // Se canceló y el cliente todavía no cerró el aviso.
  avisoCancelacionPendiente: boolean | null;
  detalles: DetallePedidoResumen[];
}

export function misPedidos(): Promise<PedidoResumen[]> {
  return apiFetchJson<PedidoResumen[]>("/pedidos/mios");
}

// --- Repartidor ---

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
  // Punto marcado en el mapa (null en pedidos anteriores a las coordenadas).
  latitud: number | null;
  longitud: number | null;
  items: ItemCocina[];
}

// Pool de pedidos PREPARADO + DELIVERY que ningún repartidor tomó todavía.
export function pedidosDisponiblesEnvio(): Promise<PedidoEntrega[]> {
  return apiFetchJson<PedidoEntrega[]>("/pedidos/disponibles-envio");
}

// Pedidos que este repartidor ya tomó y todavía no marcó como entregados.
export function misEntregas(): Promise<PedidoEntrega[]> {
  return apiFetchJson<PedidoEntrega[]>("/pedidos/mis-entregas");
}

// El cliente cerró el aviso de "tu pedido fue cancelado".
export function marcarAvisoCancelacionVisto(idPedido: number): Promise<void> {
  return apiFetchJson<void>(`/pedidos/${idPedido}/aviso-cancelacion/visto`, { method: "PATCH" });
}

export function tomarPedido(idPedido: number): Promise<PedidoEntrega> {
  return apiFetchJson<PedidoEntrega>(`/pedidos/${idPedido}/tomar`, { method: "PATCH" });
}

export function marcarEntregado(idPedido: number): Promise<PedidoEntrega> {
  return apiFetchJson<PedidoEntrega>(`/pedidos/${idPedido}/entregar`, { method: "PATCH" });
}

// Confirma que se cobró en efectivo (mostrador o puerta). Paso separado de marcar la
// entrega; un pedido con Mercado Pago se paga solo, nunca pasa por acá.
export function confirmarCobroEfectivo(idPedido: number): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/pago/confirmar`, { method: "PATCH" });
}

export interface VerificacionPago {
  idPedido: number;
  estadoPago: EstadoPagoApi;
  // false = Mercado Pago todavía no registra ningún pago para ese pedido.
  pagoEncontrado: boolean;
}

// Le pregunta al backend (que le pregunta a Mercado Pago) cómo salió el pago del pedido, sin
// depender de que haya llegado el webhook.
export function verificarPagoMercadoPago(idPedido: number): Promise<VerificacionPago> {
  return apiFetchJson<VerificacionPago>(`/pedidos/${idPedido}/pago/verificar`, { method: "POST" });
}

// --- Cocinero ---

// Si es una promoción, "incluye" trae lo que hay que preparar (cantidades ya multiplicadas).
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

// EN_PROCESO + DEMORADO, ya ordenados por hora estimada (más urgente primero).
export function pedidosParaCocina(): Promise<PedidoCocina[]> {
  return apiFetchJson<PedidoCocina[]>("/pedidos/cocina");
}

export function cambiarEstadoPedido(
  idPedido: number,
  nuevoEstado: EstadoPedidoApi
): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/estado`, {
    method: "PUT",
    body: JSON.stringify({ nuevoEstado }),
  });
}

// --- Cajero ---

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

// Rechaza un pedido pendiente; si ya estaba pagado con Mercado Pago, el backend reintegra el pago.
// Con reintegroManual (cuando el reintegro automático falló) se rechaza igual y la devolución
// queda pendiente, para hacerla desde el panel de Mercado Pago.
export function rechazarPedido(idPedido: number, motivo: string, reintegroManual = false): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/rechazar`, {
    method: "PATCH",
    body: JSON.stringify({ motivo, reintegroManual }),
  });
}

// Rechazados ya cobrados por Mercado Pago cuya devolución está pendiente.
export function reintegrosPendientes(): Promise<PedidoCaja[]> {
  return apiFetchJson<PedidoCaja[]>("/pedidos/reintegros-pendientes");
}

// El cajero ya devolvió el pago desde el panel de Mercado Pago.
export function marcarReintegrado(idPedido: number): Promise<unknown> {
  return apiFetchJson(`/pedidos/${idPedido}/reintegro-manual`, { method: "PATCH" });
}

// Pedidos recién ingresados que el cajero todavía no aceptó.
export function pedidosPendientes(): Promise<PedidoCaja[]> {
  return apiFetchJson<PedidoCaja[]>("/pedidos/pendientes");
}

// PREPARADO + retiro en tienda: listos para entregar y cobrar en el mostrador.
export function pedidosParaEntregarEnLocal(): Promise<PedidoCaja[]> {
  return apiFetchJson<PedidoCaja[]>("/pedidos/para-entregar");
}
