import { apiFetchJson } from "../api/client";

export interface Local {
  nombre: string;
  direccion: string | null;
  horarioApertura: string;
  horarioCierre: string;
  abiertoAhora: boolean;
  abiertoManual: boolean;
}

// Función para obtener local
export function obtenerLocal(): Promise<Local> {
  return apiFetchJson<Local>("/local");
}

// Función para cambiar abierto manual
export function cambiarAbiertoManual(abierto: boolean): Promise<Local> {
  return apiFetchJson<Local>("/local/abierto-manual", {
    method: "PUT",
    body: JSON.stringify({ abierto }),
  });
}

export const urlComoLlegar = (direccion: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;
