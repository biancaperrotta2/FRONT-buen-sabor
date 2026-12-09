import { useEffect, useState } from "react";
import { apiFetchJson } from "../api/client";

// Franja mostaza del inicio con los nombres reales del menú pasando de derecha a izquierda.
// Si el menú no se puede traer, muestra lo que el local hace siempre.
const RESPALDO = ["Hamburguesas caseras", "Papas con cheddar", "Combos", "Bebidas frías", "Pan de elaboración propia"];

export const FranjaProductos = () => {
  const [nombres, setNombres] = useState<string[]>(RESPALDO);

  useEffect(() => {
    Promise.all([
      apiFetchJson<{ denominacion: string }[]>("/articulo-manufacturado").catch(() => []),
      apiFetchJson<{ nombre: string }[]>("/promociones").then((ps) => ps.map((p) => ({ denominacion: p.nombre }))).catch(() => []),
    ]).then(([productos, promos]) => {
      const lista = [...promos, ...productos].map((a) => a.denominacion).filter(Boolean);
      if (lista.length >= 3) setNombres(lista.slice(0, 10));
    });
  }, []);

  // Se repite dos veces para que la animación (translateX -50%) empalme sin salto.
  const tira = [...nombres, ...nombres];
  return (
    <div className="overflow-hidden bg-mostaza py-4" aria-label={`En el menú: ${nombres.join(", ")}`}>
      <div className="franja-movimiento flex w-max items-center" aria-hidden="true">
        {tira.map((n, i) => (
          <span key={i} className="flex items-center font-display uppercase text-carbon text-lg md:text-xl whitespace-nowrap">
            <span className="px-6">{n}</span>
            <span className="h-2.5 w-2.5 rounded-full bg-carbon" />
          </span>
        ))}
      </div>
    </div>
  );
};

export default FranjaProductos;
