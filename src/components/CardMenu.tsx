import { useState } from "react";
import { urlDeImagen } from "../utils/imagen";
import { ArticuloManufacturado } from "../classes/ArticuloManufacturadoClass";
import { ArticuloInsumo } from "../classes/ArticuloInsumoClass";
import { Promocion } from "../classes/PromocionClass";

type ArticuloMenu = ArticuloManufacturado | ArticuloInsumo | Promocion;

interface Props {
  producto: ArticuloMenu;
  // Categoría (y subcategoría) que se muestra debajo del precio, como las etiquetas de la figura 17.
  etiquetas?: string[];
  onClick?: () => void;
  // El más vendido del último año: lleva la etiqueta "La más pedida".
  masPedido?: boolean;
}

// Tarjeta del catálogo (figura 17): foto arriba con el tiempo de preparación encima, título,
// descripción corta, precio y etiquetas. Sin stock: gris, con "SIN STOCK" y sin abrir el detalle.
const CardMenu = ({ producto, etiquetas = [], onClick, masPedido = false }: Props) => {
  let precio = 0;
  let imagen: string | null | undefined = null;
  // Solo los platos tienen tiempo de preparación (una bebida o una promo no lo informan).
  let tiempo = 0;
  let descripcion = "";

  if ("descripcionDescuento" in producto) {
    precio = producto.precioPromocional;
    imagen = producto.imagen || null;
    descripcion = producto.descripcionDescuento ?? "";
  } else if ("descripcion" in producto) {
    precio = producto.precioVenta;
    imagen = producto.imagen;
    tiempo = producto.tiempoEstimado;
    descripcion = producto.descripcion ?? "";
  } else {
    precio = producto.precioVenta;
    imagen = producto.imagen;
  }

  const denominacion = producto.denominacion;
  const sinStock = producto.disponible === false;
  const [imagenRota, setImagenRota] = useState(false);
  const urlImagen = imagenRota ? null : urlDeImagen(imagen);

  const contenido = (
    <>
      <div className="relative aspect-[4/3] bg-carbon overflow-hidden">
        {urlImagen && (
          <img
            src={urlImagen}
            alt=""
            onError={() => setImagenRota(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        {tiempo > 0 && (
          <span className="absolute bottom-3 left-3 bg-carbon/85 text-pan text-xs font-medium rounded-full px-3 py-1">
            {tiempo} min
          </span>
        )}
        {sinStock && (
          <span className="absolute top-3 right-3 bg-ketchup text-white text-[10px] font-bold tracking-wide rounded-full px-3 py-1">
            SIN STOCK
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="font-display uppercase text-sm leading-snug text-pan">{denominacion}</p>
        {descripcion && <p className="text-sm leading-relaxed text-pan/65 line-clamp-2">{descripcion}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-1">
          <span className="text-lg font-semibold text-mostaza tabular-nums">${precio.toLocaleString("es-AR")}</span>
          {etiquetas.length > 0 && <span className="text-xs text-pan/55">{etiquetas.join(" · ")}</span>}
          {masPedido && !sinStock && (
            <span className="rounded-full bg-mostaza px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-carbon">
              La más pedida
            </span>
          )}
        </div>
      </div>
    </>
  );

  // Botón real (accesible con teclado) salvo que no tenga stock, que queda como tarjeta inerte.
  return sinStock ? (
    <div aria-disabled="true" aria-label={`${denominacion}, sin stock`} className="flex flex-col h-full overflow-hidden rounded-xl bg-carbon ring-1 ring-white/5 opacity-50 grayscale cursor-not-allowed">
      {contenido}
    </div>
  ) : (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ver detalle de ${denominacion}`}
      className="group flex flex-col h-full w-full overflow-hidden text-left rounded-xl bg-carbon ring-1 ring-white/5 transition-colors hover:ring-mostaza/50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-mostaza"
    >
      {contenido}
    </button>
  );
};

export default CardMenu;
