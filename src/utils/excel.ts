import * as XLSX from "xlsx";
import type { PageResponse, ParametrosTabla } from "../services/paginacion";

// Una columna del Excel: título y cómo sacar el valor de cada fila. Los montos van como número
// (no como texto "$1.500") para que se puedan sumar en el Excel.
export interface ColumnaExcel<T> {
  titulo: string;
  valor: (fila: T) => string | number | boolean | null | undefined;
  ancho?: number; // en caracteres
}

// Descarga un .xlsx con una hoja. El nombre lleva la fecha local (ej. clientes-2026-11-29.xlsx).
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

// Trae TODAS las filas que coinciden con la búsqueda y el orden actuales de una tabla paginada
// (no solo la página visible), pidiendo de a 500 al mismo endpoint que usa la tabla.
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

// "2026-11-29" -> "29/11/2026" (el Excel lo muestra igual que la tabla).
export const fechaExcel = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");
