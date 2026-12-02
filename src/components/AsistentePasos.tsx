import { useState, type ReactNode } from "react";

export interface PasoAsistente {
  titulo: string;
  contenido: ReactNode;
  // Por qué no se puede seguir (campos que faltan o están mal); null si el paso está completo.
  faltante: string | null;
}

// Formulario por pasos verticales (historias #19, #22 y #26; figuras 48 a 52, 55 a 58 y 62 a 65):
// solo el paso actual está abierto, con "Volver" y "Siguiente" (deshabilitado mientras falte
// algo); el último tiene "Guardar". Al editar, los datos ya están completos, así que se puede
// tocar cualquier paso para ir directo; al crear, solo los pasos ya recorridos.
export const AsistentePasos = ({
  pasos,
  edicion,
  guardando,
  onGuardar,
  textoGuardar = "Guardar",
}: {
  pasos: PasoAsistente[];
  edicion: boolean;
  guardando: boolean;
  onGuardar: () => void;
  textoGuardar?: string;
}) => {
  const [actual, setActual] = useState(0);
  const [recorrido, setRecorrido] = useState(0);

  const ir = (i: number) => {
    setActual(i);
    setRecorrido((r) => Math.max(r, i));
  };
  const primerIncompleto = pasos.findIndex((p) => p.faltante !== null);
  const esUltimo = actual === pasos.length - 1;

  return (
    <ol className="space-y-1">
      {pasos.map((paso, i) => {
        const abierto = i === actual;
        const navegable = !abierto && (edicion || i <= recorrido);
        const completo = paso.faltante === null && (edicion || i < recorrido || (i <= recorrido && !abierto));
        return (
          <li key={paso.titulo} className="relative pl-9">
            {/* línea que une los números */}
            {i < pasos.length - 1 && <span className="absolute left-[11px] top-7 bottom-[-4px] w-px bg-gray-300" aria-hidden="true" />}
            <span
              className={`absolute left-0 top-1 w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center ${
                abierto ? "bg-gray-800 text-white" : completo ? "bg-green-600 text-white" : "bg-gray-300 text-gray-700"
              }`}
              aria-hidden="true"
            >
              {completo && !abierto ? "✓" : i + 1}
            </span>
            {navegable ? (
              <button type="button" onClick={() => ir(i)} className="py-1 text-sm text-gray-700 hover:underline text-left">
                {paso.titulo}
              </button>
            ) : (
              <p className={`py-1 text-sm ${abierto ? "font-semibold text-gray-900" : "text-gray-500"}`} aria-current={abierto ? "step" : undefined}>
                {paso.titulo}
              </p>
            )}

            {abierto && (
              <div className="pb-4 pt-2 space-y-4">
                {paso.contenido}

                {!esUltimo && paso.faltante && <p className="text-xs text-gray-500">Para seguir falta: {paso.faltante}</p>}
                {esUltimo && primerIncompleto !== -1 && primerIncompleto !== actual && (
                  <p className="text-xs text-red-600">
                    Falta completar el paso {primerIncompleto + 1} ({pasos[primerIncompleto].titulo}): {pasos[primerIncompleto].faltante}
                  </p>
                )}
                {esUltimo && paso.faltante && <p className="text-xs text-gray-500">Para guardar falta: {paso.faltante}</p>}

                <div className="flex gap-3">
                  {i > 0 && (
                    <button type="button" onClick={() => ir(i - 1)} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
                      Volver
                    </button>
                  )}
                  {esUltimo ? (
                    <button
                      type="button"
                      onClick={onGuardar}
                      disabled={guardando || primerIncompleto !== -1}
                      className="bg-green-600 hover:bg-green-700 text-white rounded-md px-5 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {guardando ? "Guardando..." : textoGuardar}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => ir(i + 1)}
                      disabled={paso.faltante !== null}
                      className="bg-gray-800 hover:bg-gray-900 text-white rounded-md px-5 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Siguiente
                    </button>
                  )}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default AsistentePasos;
