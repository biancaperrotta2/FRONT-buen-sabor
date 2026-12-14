import type { EstadoPagoApi, FormaPagoApi } from "./pedidoService";
import { apiFetch, apiFetchJson } from "../api/client";
import { construirQueryTabla, type PageResponse, type ParametrosTabla } from "./paginacion";

// Función para generar factura desde pedido
export function generarFacturaDesdePedido(idPedido: number): Promise<unknown> {
  return apiFetchJson(`/facturas/pedido/${idPedido}`, { method: "POST" });
}

export interface Factura {
  idFactura: number;
  idPedido: number;
  idCliente: number;
  nombreCliente: string | null;
  fecha: string;
  total: number;
  numeroFactura: string;
  formaPago: FormaPagoApi | null;
  estadoPago: EstadoPagoApi | null;
}

// Función para listar facturas
export function listarFacturas(params: ParametrosTabla): Promise<PageResponse<Factura>> {
  return apiFetchJson<PageResponse<Factura>>(`/facturas?${construirQueryTabla(params)}`);
}

// Función para abrir factura PDF
export async function abrirFacturaPdf(idFactura: number): Promise<void> {
  const ventana = window.open("", "_blank");
  try {
    const res = await apiFetch(`/facturas/${idFactura}/pdf`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    if (ventana) {
      ventana.location.href = url;
    } else {
      window.open(url, "_blank");
    }
  } catch (e) {
    ventana?.close();
    throw e;
  }
}

// Función para abrir factura por pedido
export async function abrirFacturaPorPedido(idPedido: number): Promise<void> {
  const ventana = window.open("", "_blank");
  try {
    const res = await apiFetch(`/facturas/pedido/${idPedido}/pdf`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    if (ventana) {
      ventana.location.href = url;
    } else {
      window.open(url, "_blank");
    }
  } catch (e) {
    ventana?.close();
    throw e;
  }
}
