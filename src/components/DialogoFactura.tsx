import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { mensajeDeError } from "../api/client";
import { obtenerVistaPreviaFactura } from "../services/ordenesService";
import { abrirFacturaPdf } from "../services/facturaService";

// Diálogo con la factura en pantalla (vista previa HTML del backend) y "Descargar PDF". Lo usan
// el diálogo de Cliente (historia #12) y la página Facturas (historia #13). Se monta en
// #modal-root por encima de otros diálogos.
export const DialogoFactura = ({
  idFactura,
  titulo,
  onClose,
}: {
  idFactura: number;
  titulo?: string;
  onClose: () => void;
}) => {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorPdf, setErrorPdf] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    setHtml(null);
    setError(null);
    obtenerVistaPreviaFactura(idFactura)
      .then((h) => !cancelado && setHtml(h))
      .catch((e) => !cancelado && setError(`No se pudo cargar la factura: ${mensajeDeError(e)}`));
    return () => {
      cancelado = true;
    };
  }, [idFactura]);

  const descargar = async () => {
    setErrorPdf(null);
    try {
      await abrirFacturaPdf(idFactura);
    } catch (e) {
      setErrorPdf(`No se pudo abrir el PDF: ${mensajeDeError(e)}`);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-dialogo-factura"
    >
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-3xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 id="titulo-dialogo-factura" className="text-lg font-semibold text-gray-800">
            {titulo ?? `Factura #${idFactura}`}
          </h2>
          <button onClick={onClose} className="cursor-pointer text-gray-500 hover:text-gray-700 text-xl font-bold" aria-label="Cerrar">
            &times;
          </button>
        </div>
        <div className="p-4 space-y-3">
          {error ? (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          ) : html === null ? (
            <p className="text-sm text-gray-500">Cargando factura...</p>
          ) : (
            <iframe title="Vista previa de la factura" srcDoc={html} className="w-full h-[65vh] border border-gray-300 rounded-lg" />
          )}
          {errorPdf && (
            <p role="alert" className="text-sm text-red-600">
              {errorPdf}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button onClick={onClose} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
              Cerrar
            </button>
            <button
              onClick={descargar}
              disabled={!!error}
              className="bg-gray-700 hover:bg-gray-800 text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-50"
            >
              Descargar PDF
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root")!
  );
};

export default DialogoFactura;
