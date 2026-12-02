import { useEffect, useMemo, useState } from "react";
import type { Direccion } from "../services/paginacion";

// Igual que useTablaServidor (búsqueda en vivo, orden de 3 estados por columna y paginado) pero
// sobre una lista que ya está en el navegador. Para listas chicas que se refrescan solas, como las
// de la página Entregas (historia #2).
export const useTablaLocal = <T>(
  filas: T[],
  {
    coincide,
    valorOrden,
    tamanio = 10,
  }: {
    coincide: (fila: T, busqueda: string) => boolean;
    valorOrden: Record<string, (fila: T) => string | number>;
    tamanio?: number;
  }
) => {
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(0);
  const [ordenarPor, setOrdenarPor] = useState<string | null>(null);
  const [direccion, setDireccion] = useState<Direccion>(null);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    let lista = q ? filas.filter((f) => coincide(f, q)) : [...filas];
    const valor = ordenarPor ? valorOrden[ordenarPor] : null;
    if (valor && direccion) {
      const signo = direccion === "asc" ? 1 : -1;
      lista = lista.sort((a, b) => {
        const va = valor(a);
        const vb = valor(b);
        const cmp = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "es");
        return cmp * signo;
      });
    }
    return lista;
    // coincide y valorOrden son funciones estables por página; no hace falta recalcular por ellas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filas, busqueda, ordenarPor, direccion]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / tamanio));
  // Si la lista se achica (se tomó o entregó un pedido), no quedarse en una página vacía.
  useEffect(() => {
    if (pagina > totalPaginas - 1) setPagina(totalPaginas - 1);
  }, [pagina, totalPaginas]);

  const alClickearColumna = (campo: string) => {
    if (ordenarPor !== campo) {
      setOrdenarPor(campo);
      setDireccion("asc");
    } else if (direccion === "asc") {
      setDireccion("desc");
    } else {
      setOrdenarPor(null);
      setDireccion(null);
    }
    setPagina(0);
  };

  return {
    busqueda,
    setBusqueda: (v: string) => {
      setBusqueda(v);
      setPagina(0);
    },
    pagina,
    setPagina,
    ordenarPor,
    direccion,
    alClickearColumna,
    visibles: filtradas.slice(pagina * tamanio, (pagina + 1) * tamanio),
    totalElementos: filtradas.length,
    totalPaginas,
    tamanio,
  };
};
