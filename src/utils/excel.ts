import * as XLSX from "xlsx";
import type { PageResponse, ParametrosTabla } from "../services/paginacion";

export interface ColumnaExcel<T> {
  titulo: string;
  valor: (fila: T) => string | number | boolean | null | undefined;
  ancho?: number;
}

export function descargarExcel<T>(nombreBase: string, columnas: ColumnaExcel<T>[], filas: T[], nombreHoja = "Datos") {
  const datos = filas.map((fila) =>
    Object.fromEntries(columnas.map((c) => [c.titulo, c.valor(fila) ?? ""]))
  );
  const hoja = XLSX.utils.json_to_sheet(datos, { header: columnas.map((c) => c.titulo) });
  hoja["!cols"] = columnas.map((c) => ({ wch: c.ancho ?? Math.max(12, c.titulo.length + 2) }));
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, nombreHoja);
  XLSX.writeFile(libro, `${nombreBase}-${hoyLocal()}.xlsx`);
}

export async function traerTodas<T>(
  fetchFn: (params: ParametrosTabla) => Promise<PageResponse<T>>,
  params: Pick<ParametrosTabla, "busqueda" | "ordenarPor" | "direccion">
): Promise<T[]> {
  const todas: T[] = [];
  let pagina = 0;
  let totalPaginas = 1;
  while (pagina < totalPaginas) {
    const respuesta = await fetchFn({ ...params, pagina, tamanio: 500 });
    todas.push(...respuesta.contenido);
    totalPaginas = respuesta.totalPaginas;
    pagina++;
  }
  return todas;
}

const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const fechaExcel = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");
