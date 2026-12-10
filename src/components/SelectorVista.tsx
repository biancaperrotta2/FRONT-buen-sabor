import { useState } from "react";

export type Vista = "tablero" | "tabla";

// Tablero (por defecto) o tabla (la del enunciado, con paginado y orden por columna). Se recuerda
// por pantalla en este navegador.
export function useVista(clave: string): [Vista, (v: Vista) => void] {
  const [vista, setVista] = useState<Vista>(() => {
    try {
      return localStorage.getItem(`buenSabor.vista.${clave}`) === "tabla" ? "tabla" : "tablero";
    } catch {
      return "tablero";
    }
  });
  const cambiar = (v: Vista) => {
    setVista(v);
    try {
      localStorage.setItem(`buenSabor.vista.${clave}`, v);
    } catch {
      // sin almacenamiento: solo dura mientras la página esté abierta
    }
  };
  return [vista, cambiar];
}

export const BotonVista = ({ vista, onCambiar }: { vista: Vista; onCambiar: (v: Vista) => void }) => (
  <button
    type="button"
    onClick={() => onCambiar(vista === "tablero" ? "tabla" : "tablero")}
    className="cursor-pointer text-sm border border-gray-300 bg-white rounded-full px-4 py-1.5 text-gray-700 hover:border-carbon hover:text-carbon"
  >
    {vista === "tablero" ? "Ver como tabla" : "Ver tablero"}
  </button>
);
