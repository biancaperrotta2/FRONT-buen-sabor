// "Disponibilidad" con colores (enunciado: tablas de Catálogo, Semielaborados e Insumos). La regla
// la calcula el backend (NivelStock): rojo en el mínimo o por debajo, amarillo en el primer cuarto
// entre mínimo y máximo, verde de ahí para arriba; un producto toma el color de su peor ingrediente.
export type NivelStock = "SUFICIENTE" | "ULTIMAS" | "AGOTADO";

export const NIVEL_STOCK: Record<NivelStock, { texto: string; color: string; explicacion: string }> = {
  SUFICIENTE: { texto: "Suficiente", color: "bg-green-500", explicacion: "Stock por encima del primer cuarto entre mínimo y máximo" },
  ULTIMAS: { texto: "Últimas unidades", color: "bg-yellow-400", explicacion: "Stock cerca del mínimo (primer cuarto entre mínimo y máximo)" },
  AGOTADO: { texto: "Agotado", color: "bg-red-500", explicacion: "Stock en el mínimo o por debajo, o no alcanza para preparar uno" },
};

const SIN_RECETA = { texto: "Sin receta", color: "bg-gray-300", explicacion: "No tiene ingredientes cargados: no controla stock" };

// Círculo de color + texto (no solo el color, para que se entienda sin distinguir colores).
// nivel null = producto sin receta.
export const IndicadorDisponibilidad = ({ nivel, sinReceta = false }: { nivel: NivelStock | null | undefined; sinReceta?: boolean }) => {
  const datos = nivel ? NIVEL_STOCK[nivel] : sinReceta ? SIN_RECETA : null;
  if (!datos) return <span className="text-gray-400">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5 min-w-[5.5rem]" title={datos.explicacion}>
      <span className={`inline-block w-3 h-3 shrink-0 rounded-full ${datos.color}`} aria-hidden="true" />
      {datos.texto}
    </span>
  );
};

export default IndicadorDisponibilidad;
