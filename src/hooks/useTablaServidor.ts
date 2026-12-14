import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../api/client";
import type { Direccion, PageResponse, ParametrosTabla } from "../services/paginacion";

export function useTablaServidor<T>(
  fetchFn: (params: ParametrosTabla) => Promise<PageResponse<T>>,
  tamanioPagina = 10
) {
  const [busqueda, setBusquedaInput] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [pagina, setPagina] = useState(0);
  const [ordenarPor, setOrdenarPor] = useState<string | null>(null);
  const [direccion, setDireccion] = useState<Direccion>(null);
  const [datos, setDatos] = useState<PageResponse<T> | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setBusquedaAplicada(busqueda);
      setPagina(0);
    }, 400);
    return () => clearTimeout(timeout);
  }, [busqueda]);

  const cargar = useCallback(() => {
    setCargando(true);
    fetchFn({ busqueda: busquedaAplicada, pagina, tamanio: tamanioPagina, ordenarPor, direccion })
      .then((respuesta) => {
        setDatos(respuesta);
        setError(null);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "No pudimos cargar los datos."))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busquedaAplicada, pagina, tamanioPagina, ordenarPor, direccion]);

  useEffect(() => {
    cargar();
  }, [cargar]);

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
    busquedaAplicada,
    setBusqueda: setBusquedaInput,
    pagina,
    setPagina,
    ordenarPor,
    direccion,
    alClickearColumna,
    datos,
    cargando,
    error,
    recargar: cargar,
  };
}
