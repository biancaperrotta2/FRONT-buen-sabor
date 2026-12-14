import type { CategoriaPadreDto } from "../pages/Categorias";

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
