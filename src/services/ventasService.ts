import { apiFetchJson } from "../api/client";
import type { EstadoPagoApi, EstadoPedidoApi, FormaPagoApi, TipoEnvioApi } from "./pedidoService";

// Sección "Ventas del día" (solo admin). Una venta es un pedido ENTREGADO de esa fecha.
export interface VentasDia {
  fecha: string;
  cantidadVentas: number;
  totalVendido: number;
  ticketPromedio: number;
  costoVendido: number;
  ganancia: number;
  cantidadEnCurso: number;
  totalEnCurso: number;
  cantidadCanceladas: number;
  porFormaPago: { clave: FormaPagoApi; cantidad: number; total: number }[];
  porTipoEnvio: { clave: TipoEnvioApi; cantidad: number; total: number }[];
  ordenes: {
    id: number;
    hora: string | null;
    cliente: string | null;
    productos: number;
    formaPago: FormaPagoApi;
    tipoEnvio: TipoEnvioApi;
    estado: EstadoPedidoApi;
    estadoPago: EstadoPagoApi;
    total: number;
  }[];
}

export function ventasDelDia(fecha: string): Promise<VentasDia> {
  return apiFetchJson<VentasDia>(`/reportes/ventas-dia?fecha=${encodeURIComponent(fecha)}`);
}
