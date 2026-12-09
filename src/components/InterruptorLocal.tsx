import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../api/client";
import { cambiarAbiertoManual, obtenerLocal, type Local } from "../services/localService";
import SnackBar from "./SnackBar";

const hora = (h: string) => h.slice(0, 5);

// Panel de Administración: abre el local fuera de horario (por ejemplo, para una demostración)
// o lo devuelve a su horario normal. Queda guardado hasta que se vuelva a cambiar.
const InterruptorLocal = () => {
  const [local, setLocal] = useState<Local | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);
  const cerrarSnack = useCallback(() => setSnack(null), []);

  useEffect(() => {
    obtenerLocal()
      .then(setLocal)
      .catch(() => setError("No pudimos consultar el estado del local."));
  }, []);

  const cambiar = async (abierto: boolean) => {
    setGuardando(true);
    setError(null);
    try {
      const actualizado = await cambiarAbiertoManual(abierto);
      setLocal(actualizado);
      setSnack(abierto ? "El local quedó abierto: ya se pueden hacer pedidos" : "El local volvió a su horario normal");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No se pudo cambiar el estado del local.");
    } finally {
      setGuardando(false);
    }
  };

  const horario = local ? `${hora(local.horarioApertura)} a ${hora(local.horarioCierre)}` : "";

  return (
    <div className="bg-white rounded-lg shadow p-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold">Local</h2>
        {local ? (
          <p className="text-sm text-gray-700 mt-1">
            {local.abiertoManual ? (
              <>
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 mr-2" aria-hidden="true" />
                Abierto a mano, fuera de horario (horario normal: {horario}).
              </>
            ) : local.abiertoAhora ? (
              <>
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 mr-2" aria-hidden="true" />
                Abierto en su horario normal ({horario}).
              </>
            ) : (
              <>
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500 mr-2" aria-hidden="true" />
                Cerrado: los clientes no pueden hacer pedidos (horario: {horario}).
              </>
            )}
          </p>
        ) : (
          !error && <p className="text-sm text-gray-500 mt-1">Consultando...</p>
        )}
        {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
      </div>
      {local &&
        (local.abiertoManual ? (
          <button
            type="button"
            onClick={() => cambiar(false)}
            disabled={guardando}
            className="rounded-md px-4 py-2 font-semibold text-white bg-gray-600 hover:bg-gray-700 disabled:opacity-60"
          >
            {guardando ? "Guardando..." : "Volver al horario normal"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => cambiar(true)}
            disabled={guardando}
            className="rounded-md px-4 py-2 font-semibold text-white bg-green-600 hover:bg-green-700 disabled:opacity-60"
          >
            {guardando ? "Guardando..." : "Abrir el local ahora"}
          </button>
        ))}
      <SnackBar mensaje={snack} onCerrar={cerrarSnack} />
    </div>
  );
};

export default InterruptorLocal;
