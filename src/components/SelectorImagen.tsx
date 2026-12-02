import { useEffect, useState } from "react";
import { TAMANIO_MAXIMO_IMAGEN_MB, TIPOS_IMAGEN_PERMITIDOS } from "../services/imagenService";

export type EstadoImagen = "sin-imagen" | "cargando" | "ok" | "error";

// Paso "Especifica una imagen" de los asistentes de artículos: subir desde la computadora o pegar
// una URL (https), con vista previa. Es opcional; si hay una imagen y no carga, avisa con
// onEstado("error") para que el asistente no deje seguir.
export const SelectorImagen = ({
  vista,
  onArchivo,
  onUrl,
  onQuitar,
  onEstado,
}: {
  // Lo que hay que mostrar: la vista previa del archivo elegido o la URL guardada/pegada.
  vista: string | null;
  onArchivo: (archivo: File) => void;
  onUrl: (url: string) => void;
  onQuitar: () => void;
  onEstado: (estado: EstadoImagen) => void;
}) => {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [estado, setEstado] = useState<EstadoImagen>(vista ? "cargando" : "sin-imagen");

  useEffect(() => {
    const nuevo: EstadoImagen = vista ? "cargando" : "sin-imagen";
    setEstado(nuevo);
    onEstado(nuevo);
    // onEstado es un setState del formulario: estable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vista]);

  const marcar = (e: EstadoImagen) => {
    setEstado(e);
    onEstado(e);
  };

  const elegir = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    if (!TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) return setError("La imagen debe ser JPG, PNG o WEBP.");
    if (archivo.size > TAMANIO_MAXIMO_IMAGEN_MB * 1024 * 1024) return setError(`La imagen supera el máximo de ${TAMANIO_MAXIMO_IMAGEN_MB} MB.`);
    setError(null);
    onArchivo(archivo);
  };

  const usarUrl = () => {
    const valor = url.trim();
    if (!/^https:\/\/\S+$/i.test(valor)) return setError("La URL tiene que empezar con https:// (ej.: https://sitio.com/foto.jpg).");
    setError(null);
    setUrl("");
    onUrl(valor);
  };

  return (
    <div className="space-y-3 text-sm">
      <div className="h-40 w-full max-w-xs rounded-lg border border-dashed border-gray-400 bg-gray-50 flex items-center justify-center overflow-hidden">
        {vista ? (
          <img
            src={vista}
            alt="Vista previa de la imagen"
            className={`h-full w-full object-cover ${estado === "error" ? "hidden" : ""}`}
            onLoad={() => marcar("ok")}
            onError={() => marcar("error")}
          />
        ) : (
          <span className="text-gray-400">Sin imagen</span>
        )}
        {vista && estado === "error" && <span className="text-red-600 px-3 text-center">No se pudo cargar la imagen</span>}
      </div>

      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded">
          {vista ? "Cambiar desde la computadora" : "Subir desde la computadora"}
          <input type="file" accept={TIPOS_IMAGEN_PERMITIDOS.join(",")} className="hidden" onChange={elegir} />
        </label>
        {vista && (
          <button type="button" onClick={onQuitar} className="border border-red-400 text-red-700 rounded px-3 py-1.5 hover:bg-red-50">
            Quitar imagen
          </button>
        )}
      </div>

      <div>
        <label htmlFor="selector-imagen-url" className="text-xs text-gray-500">
          O pegá la URL de una imagen
        </label>
        <div className="flex gap-2">
          <input
            id="selector-imagen-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                usarUrl();
              }
            }}
            placeholder="https://..."
            className="flex-1 border rounded px-2 py-1.5"
          />
          <button type="button" onClick={usarUrl} disabled={!url.trim()} className="border border-gray-500 rounded px-3 py-1.5 hover:bg-gray-100 disabled:opacity-40">
            Usar URL
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      <p className="text-xs text-gray-500">JPG, PNG o WEBP, máximo {TAMANIO_MAXIMO_IMAGEN_MB} MB. Es opcional.</p>
    </div>
  );
};

export const faltanteImagen = (estado: EstadoImagen): string | null =>
  estado === "error" ? "la imagen no se pudo cargar (cambiala o quitala)" : estado === "cargando" ? "esperar a que cargue la imagen" : null;

export default SelectorImagen;
