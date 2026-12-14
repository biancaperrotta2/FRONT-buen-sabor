import type { FormaPagoApi } from "../services/pedidoService";

export const nombreFormaPago = (forma: FormaPagoApi): string =>
  forma === "EFECTIVO" ? "Efectivo" : forma === "CRIPTO" ? "Criptomonedas" : "Mercado Pago";

export const esPagoOnline = (forma: FormaPagoApi): boolean => forma === "MERCADO_PAGO" || forma === "CRIPTO";

export const nombrePasarela = (forma: FormaPagoApi): string => (forma === "CRIPTO" ? "la pasarela cripto" : "Mercado Pago");
