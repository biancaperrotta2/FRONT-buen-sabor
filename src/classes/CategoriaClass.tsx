import type { CategoriaPadreDto } from "../pages/Categorias";

// PRODUCTO: lo que ve el cliente en el menú ("Catálogo"). INSUMO: materia prima agrupada por
// tipo de ingrediente (Lácteos, Carnes...). SEMIELABORADO: preparaciones de la cocina (masas,
// medallones). Cada formulario solo ofrece las de su tipo.
export type TipoCategoria = "PRODUCTO" | "INSUMO" | "SEMIELABORADO";

export const NOMBRE_TIPO_CATEGORIA: Record<TipoCategoria, string> = {
    PRODUCTO: "Catálogo",
    SEMIELABORADO: "Semielaborados",
    INSUMO: "Insumos",
};

export class Categoria {
    id?: number;
    denominacion: string;
    categoriaPadre: CategoriaPadreDto | null;
    tipo: TipoCategoria;
    // Ícono de la categoría (se muestra en los chips del catálogo); null si no tiene.
    imagenUrl: string | null;

    constructor(
        denominacion: string,
        categoriaPadre: CategoriaPadreDto | null,
        id?: number,
        tipo: TipoCategoria = "PRODUCTO",
        imagenUrl: string | null = null,
    ) {
        this.id = id;
        this.denominacion = denominacion;
        this.categoriaPadre =  categoriaPadre ?? null;
        this.tipo = tipo;
        this.imagenUrl = imagenUrl;
    }
}
