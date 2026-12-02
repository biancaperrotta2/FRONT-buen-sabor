import { apiFetchJson } from "../api/client";
import { ArticuloInsumo } from "../classes/ArticuloInsumoClass";
import { Categoria, type TipoCategoria } from "../classes/CategoriaClass";
import { UnidadMedida } from "../classes/UnidadMedidaClass";

// Desactivar / Activar desde la tabla de Insumos (baja lógica).
export function cambiarActivoInsumo(id: number, activar: boolean): Promise<void> {
  return apiFetchJson<void>(`/insumos/${id}/${activar ? "activar" : "desactivar"}`, { method: "PATCH" });
}

interface InsumoMenuApi {
  id: number;
  denominacion: string;
  precioVenta: number;
  imagenUrl: string | null;
  categoria: { id: number; denominacion: string; tipo: TipoCategoria; categoriaPadre?: { id?: number; denominacion: string } | null } | null;
  disponible?: boolean;
}

// Público: insumos que se venden directo (ej. gaseosas) para el menú del cliente. El backend
// no expone costo ni stock en esta vista, así que esos campos quedan en 0.
export async function listarInsumosVendibles(): Promise<ArticuloInsumo[]> {
  const data = await apiFetchJson<InsumoMenuApi[]>("/insumos/vendibles");
  return data.map((i) => {
    const insumo = new ArticuloInsumo(
      i.denominacion,
      i.precioVenta,
      new UnidadMedida("Unidad"),
      i.categoria
        ? new Categoria(i.categoria.denominacion, i.categoria.categoriaPadre ?? null, i.categoria.id, i.categoria.tipo)
        : new Categoria("", null),
      0,
      0,
      0,
      false,
      i.imagenUrl ?? "",
      true,
      i.id
    );
    insumo.disponible = i.disponible ?? true;
    return insumo;
  });
}
