import { apiFetchJson } from "../api/client";

// Datos públicos del local (GET /local): dirección para "¿Cómo llegar?" y horario para el aviso
// de local cerrado. horario* vienen como "18:00:00".
export interface Local {
  nombre: string;
  direccion: string | null;
  horarioApertura: string;
  horarioCierre: string;
  abiertoAhora: boolean;
  // El administrador lo abrió a mano fuera de horario (por ejemplo, para una demostración).
  abiertoManual: boolean;
}

export function obtenerLocal(): Promise<Local> {
  return apiFetchJson<Local>("/local");
}

// Solo ADMIN: interruptor "Abrir el local ahora" del panel de Administración.
export function cambiarAbiertoManual(abierto: boolean): Promise<Local> {
  return apiFetchJson<Local>("/local/abierto-manual", {
    method: "PUT",
    body: JSON.stringify({ abierto }),
  });
}

export const urlComoLlegar = (direccion: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;
