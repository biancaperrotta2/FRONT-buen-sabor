import { useState } from "react";
import { MdFileDownload } from "react-icons/md";
import { mensajeDeError } from "../api/client";

// Botón "Exportar a Excel" de las tablas de admin (esquina inferior izquierda, historias #11,
// #13 y #15). `exportar` trae los datos y descarga el archivo; acá solo se maneja el estado.
export const BotonExportarExcel = ({ exportar, deshabilitado }: { exportar: () => Promise<void>; deshabilitado?: boolean }) => {
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const alClickear = async () => {
    setExportando(true);
    setError(null);
    try {
      await exportar();
    } catch (e) {
      setError(`No se pudo exportar: ${mensajeDeError(e)}`);
    } finally {
      setExportando(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={alClickear}
        disabled={exportando || deshabilitado}
        className="flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-3 py-2 rounded disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <MdFileDownload aria-hidden="true" className="text-lg" />
        {exportando ? "Exportando..." : "Exportar a Excel"}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default BotonExportarExcel;
