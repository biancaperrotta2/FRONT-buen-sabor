import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { misDomicilios, type Domicilio } from "../services/pedidoService";
import { useCarrito } from "../context/CarritoContext";
import FormularioDireccion from "./FormularioDireccion";

const etiqueta = (d: Domicilio) =>
  `${d.alias ? `${d.alias} · ` : ""}${d.calle} ${d.numero}${d.piso ? `, piso ${d.piso}` : ""}${d.departamento ? ` ${d.departamento}` : ""} (${d.ciudad})`;

// Diálogo "¡Bienvenido!" (historia #5, criterios 8 y 9, figura 9): después de iniciar sesión, el
// cliente elige su dirección de envío y "¡Empezar a comprar!" lo lleva al catálogo con el carrito
// en delivery a esa dirección. Si no tiene direcciones, puede cargar una. La X lo saltea: va al
// catálogo con "Retiro en el local".
export const DialogoBienvenida = ({ onTerminar }: { onTerminar: () => void }) => {
  const idSelect = useId();
  const { setDomicilioSeleccionado, setTipoEntrega } = useCarrito();
  const [direcciones, setDirecciones] = useState<Domicilio[] | null>(null);
  const [idElegido, setIdElegido] = useState<number | "">("");
  const [cargandoDireccion, setCargandoDireccion] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    misDomicilios()
      .then((lista) => {
        setDirecciones(lista);
        if (lista.length > 0) setIdElegido(lista[0].id);
      })
      .catch(() => {
        setDirecciones([]);
        setError("No pudimos cargar tus direcciones. Podés elegirla después desde el carrito.");
      });
  }, []);

  const empezar = (domicilio: Domicilio) => {
    setDomicilioSeleccionado(domicilio);
    setTipoEntrega("delivery");
    onTerminar();
  };

  if (cargandoDireccion) {
    return (
      <FormularioDireccion
        inicial={null}
        titulo="Agregá una dirección de envío"
        textoGuardar="¡Empezar a comprar!"
        onClose={() => setCargandoDireccion(false)}
        onGuardado={empezar}
      />
    );
  }

  const elegido = direcciones?.find((d) => d.id === idElegido) ?? null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-bienvenida">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-5 text-black">
        <div className="flex items-start justify-between gap-4">
          <h2 id="titulo-bienvenida" className="text-lg font-semibold text-gray-800">
            ¡Bienvenido!
          </h2>
          <button
            type="button"
            onClick={() => {
              setTipoEntrega("tienda");
              onTerminar();
            }}
            aria-label="Cerrar" title="Cerrar y retirar en el local" className="text-gray-600 hover:text-black">
            <MdClose className="text-2xl" />
          </button>
        </div>

        {direcciones === null ? (
          <p className="text-sm text-gray-500">Cargando tus direcciones...</p>
        ) : direcciones.length > 0 ? (
          <div>
            <label htmlFor={idSelect} className="text-xs text-gray-500">
              Dirección de envío
            </label>
            <select
              id={idSelect}
              value={idElegido}
              onChange={(e) => setIdElegido(e.target.value === "" ? "" : Number(e.target.value))}
              className="w-full border-b border-gray-300 py-2 text-sm bg-transparent focus:outline-none focus:border-gray-500"
            >
              <option value="">Seleccionar dirección de envío</option>
              {direcciones.map((d) => (
                <option key={d.id} value={d.id}>
                  {etiqueta(d)}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setCargandoDireccion(true)} className="text-xs text-amber-700 font-medium hover:underline mt-2">
              Agregar otra dirección
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Todavía no tenés direcciones de envío guardadas.</p>
            <button
              type="button"
              onClick={() => setCargandoDireccion(true)}
              className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100"
            >
              Agregar una dirección
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={!elegido}
          onClick={() => elegido && empezar(elegido)}
          className="w-full bg-gray-700 hover:bg-gray-800 text-white rounded-md py-2 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ¡Empezar a comprar!
        </button>
        <p className="text-xs text-gray-500 text-center">¿Vas a retirar en el local? Cerrá con la X.</p>
      </div>
    </div>,
    document.getElementById("modal-root")!
  );
};

export default DialogoBienvenida;
