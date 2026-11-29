import { UnidadMedida } from "./UnidadMedidaClass";
import { Categoria } from "./CategoriaClass";
import type { NivelStock } from "../components/IndicadorDisponibilidad";

export abstract class Articulo {
  id?: number;
  denominacion: string;
  precioVenta: number;
  activo: boolean;
  unidadMedida: UnidadMedida;
  categoria: Categoria;
  imagen: string;
  // Solo lo informa el menú público: false = sin stock para vender 1 (tarjeta "Sin stock").
  disponible: boolean = true;
  // Tablas de admin: color de disponibilidad (null en un producto sin receta).
  nivelStock: NivelStock | null = null;

  constructor(
    denominacion: string,
    precioVenta: number,
    unidadMedida: UnidadMedida,
    categoria: Categoria,
    imagen : string,
    activo: boolean = true,
    id?: number
    
  ) {
    this.id = id;
    this.denominacion = denominacion;
    this.precioVenta = precioVenta;
    this.unidadMedida = unidadMedida;
    this.categoria = categoria;
    this.activo = activo;
    this.imagen = imagen
  }
}

