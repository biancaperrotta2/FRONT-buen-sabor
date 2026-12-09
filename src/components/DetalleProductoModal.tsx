import React, { useState, useEffect } from "react";
import { ArticuloManufacturado } from "../classes/ArticuloManufacturadoClass";
import { ArticuloInsumo } from "../classes/ArticuloInsumoClass";
import { Promocion } from "../classes/PromocionClass";
import { useCarrito } from "../context/CarritoContext";
import { useAuth } from "../context/AuthContext";  // <-- Importamos useAuth
import { urlDeImagen } from "../utils/imagen";
import { MdAdd, MdRemove } from "react-icons/md";

type ArticuloMenu = ArticuloManufacturado | ArticuloInsumo | Promocion;

interface DetalleProductoProps {
  visible: boolean;
  onClose: () => void;
  producto: ArticuloMenu | null;
}

const DetalleProductoModal: React.FC<DetalleProductoProps> = ({
  visible,
  onClose,
  producto,
}) => {
  const [cantidad, setCantidad] = useState(1);
  const { agregarAlCarrito } = useCarrito();
  const { usuario } = useAuth(); // <-- Obtenemos usuario

  useEffect(() => {
    if (visible) setCantidad(1);
  }, [visible, producto]);

  if (!visible || !producto) return null;

  let descripcion = "";
  let precio = 0;
  let imagen: string | null | undefined = null;
  let nombre = producto.denominacion;

  if ("descripcionDescuento" in producto) {
    descripcion = producto.descripcionDescuento;
    precio = producto.precioPromocional;
    imagen = producto.imagen || null;
  } else if ("descripcion" in producto) {
    descripcion = producto.descripcion;
    precio = producto.precioVenta;
    imagen = producto.imagen;
  } else if ("esParaElaborar" in producto) {
    descripcion = producto.esParaElaborar
      ? "Insumo para elaboración"
      : "Producto directo al consumidor";
    precio = producto.precioVenta;
    imagen = producto.imagen;
  }
  const urlImagen = urlDeImagen(imagen);

  return (
    <div className="fixed pt-30 inset-0 z-50 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg w-[90%] max-w-xl overflow-hidden relative">
        {urlImagen && (
          <img
            src={urlImagen}
            alt={nombre}
            onError={(e) => (e.currentTarget.style.display = "none")}
            className="w-full h-60 object-cover"
          />
        )}
        <div className="p-4">
          <h2 className="text-2xl font-bold mb-1">{nombre}</h2>
          <p className="text-gray-700 italic mb-4">{descripcion}</p>
          <div className="text-xl font-semibold mb-4">${precio.toFixed(2)}</div>

          <div className="flex items-center justify-between">
            <span className="text-sm mr-3">Cantidad</span>
            {/* Igual que en el carrito: solo − y +, nunca menos de 1. */}
            <div className="flex items-center gap-3" role="group" aria-label="Cantidad">
              <button
                type="button"
                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                disabled={cantidad <= 1}
                aria-label={`Restar una unidad de ${nombre}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:border-carbon disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <MdRemove />
              </button>
              <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">{cantidad}</span>
              <button
                type="button"
                onClick={() => setCantidad((c) => c + 1)}
                aria-label={`Sumar una unidad de ${nombre}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:border-carbon cursor-pointer"
              >
                <MdAdd />
              </button>
            </div>
            <button
              onClick={() => {
                if (usuario) {
                  agregarAlCarrito(producto, cantidad);
                  onClose();
                }
              }}
              disabled={!usuario}
              className={`px-4 py-2 rounded-full ml-auto ${
                usuario
                  ? "bg-mostaza text-carbon font-semibold hover:bg-amber-300 cursor-pointer"
                  : "bg-gray-400 text-white cursor-not-allowed"
              }`}
              title={usuario ? "Agregar a mi orden" : "Debes iniciar sesión para agregar productos"}
            >
              Agregar a mi orden
            </button>
          </div>

          {!usuario && (
            <p className="mt-2 text-sm text-red-600">
              Debes iniciar sesión para agregar productos al carrito.
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-4 right-4 text-gray-600 text-2xl"
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export default DetalleProductoModal;



