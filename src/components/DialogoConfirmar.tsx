import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

// Diálogo de confirmación del enunciado ("se abrirá un diálogo de confirmación. Si el usuario hace
// click en el botón “Sí” del diálogo, entonces se eliminará el registro"), en lugar de la ventanita
// nativa del navegador. onConfirmar puede ser async: mientras corre, los botones se deshabilitan.
export const DialogoConfirmar = ({
  titulo,
  children,
  textoSi = "Sí",
  peligroso = true,
  onConfirmar,
  onCancelar,
}: {
  titulo: string;
  children?: ReactNode;
  textoSi?: string;
  peligroso?: boolean;
  onConfirmar: () => void | Promise<void>;
  onCancelar: () => void;
}) => {
  const [procesando, setProcesando] = useState(false);

  const confirmar = async () => {
    setProcesando(true);
    try {
      await onConfirmar();
    } finally {
      setProcesando(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] bg-black/40 flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="titulo-confirmar">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full text-center text-black">
        <h2 id="titulo-confirmar" className="font-semibold text-gray-800 mb-2">
          {titulo}
        </h2>
        {children && <div className="text-sm text-gray-600 mb-4">{children}</div>}
        <div className="flex justify-center gap-3 mt-4">
          <button onClick={onCancelar} disabled={procesando} className="border border-gray-400 rounded-md px-5 py-1.5 text-sm hover:bg-gray-100 disabled:opacity-50">
            No
          </button>
          <button
            onClick={confirmar}
            disabled={procesando}
            className={`${peligroso ? "bg-red-600 hover:bg-red-700" : "bg-gray-800 hover:bg-gray-900"} text-white rounded-md px-5 py-1.5 text-sm font-semibold disabled:opacity-50`}
          >
            {procesando ? "..." : textoSi}
          </button>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root")!
  );
};

export default DialogoConfirmar;
