import { useState } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { mensajeDeError } from "../api/client";

// Botón "Desactivar" / "Activar" de las tablas de Productos e Insumos (baja lógica), con
// confirmación. Si el backend lo rechaza (ej. está en un combo activo) el motivo se ve en el diálogo.
export const BotonActivacion = ({
  nombre,
  activo,
  cambiar,
  onListo,
}: {
  nombre: string;
  activo: boolean;
  cambiar: (activar: boolean) => Promise<void>;
  onListo: () => void;
}) => {
  const [abierto, setAbierto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const accion = activo ? "Desactivar" : "Activar";

  const confirmar = async () => {
    setEnviando(true);
    setError(null);
    try {
      await cambiar(!activo);
      setAbierto(false);
      onListo();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setAbierto(true);
        }}
        className={`cursor-pointer text-white px-3 py-2 rounded whitespace-nowrap ${
          activo ? "bg-amber-600 hover:bg-amber-700" : "bg-green-600 hover:bg-green-700"
        }`}
      >
        {accion}
      </button>
      {abierto &&
        createPortal(
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[10002] px-4">
            <div role="alertdialog" aria-modal="true" aria-labelledby="titulo-activacion" className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 text-black">
              <div className="flex items-center justify-between mb-3">
                <h2 id="titulo-activacion" className="text-lg font-semibold text-gray-800">
                  ¿{accion} "{nombre.trim()}"?
                </h2>
                <button onClick={() => setAbierto(false)} aria-label="Cerrar" className="text-gray-600 hover:text-black">
                  <MdClose className="text-xl" />
                </button>
              </div>
              <p className="text-sm text-gray-600">
                {activo
                  ? "Deja de salir en el menú y en los buscadores de recetas y combos. Sigue en el historial de pedidos y lo podés volver a activar cuando quieras."
                  : "Vuelve a salir en el menú y en los buscadores."}
              </p>
              {error && (
                <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2 mt-3">
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-2 mt-5">
                <button onClick={() => setAbierto(false)} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
                  Cancelar
                </button>
                <button
                  onClick={confirmar}
                  disabled={enviando}
                  className={`text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-60 ${
                    activo ? "bg-amber-600 hover:bg-amber-700" : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {enviando ? "Guardando..." : `Sí, ${accion.toLowerCase()}`}
                </button>
              </div>
            </div>
          </div>,
          document.getElementById("modal-root")!
        )}
    </>
  );
};

export default BotonActivacion;
