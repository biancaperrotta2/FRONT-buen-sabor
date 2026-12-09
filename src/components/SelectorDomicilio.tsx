import { useEffect, useState } from "react";
import { misDomicilios, type Domicilio } from "../services/pedidoService";
import FormularioDireccion from "./FormularioDireccion";

interface Props {
  seleccionado: Domicilio | null;
  onSeleccionar: (domicilio: Domicilio) => void;
}

// Elegir una dirección guardada para el envío (carrito, figura 21). "Añadir nueva dirección" abre
// el mismo formulario con mapa que "Mis direcciones" (figura 14).
export const SelectorDomicilio = ({ seleccionado, onSeleccionar }: Props) => {
  const [domicilios, setDomicilios] = useState<Domicilio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    misDomicilios()
      .then((lista) => {
        setDomicilios(lista);
        // Si la elegida ya no existe (se borró en "Mis direcciones"), se pasa a la primera.
        const sigue = seleccionado && lista.some((d) => d.id === seleccionado.id);
        if (lista.length > 0 && !sigue) onSeleccionar(lista[0]);
      })
      .catch(() => setError("No pudimos cargar tus direcciones guardadas."))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (cargando) {
    return <p className="text-sm text-gray-500">Cargando direcciones...</p>;
  }

  return (
    <div className="text-sm">
      {domicilios.length > 0 ? (
        <div className="space-y-2">
          <select
            value={seleccionado?.id ?? ""}
            onChange={(e) => {
              const elegido = domicilios.find((d) => d.id === Number(e.target.value));
              if (elegido) onSeleccionar(elegido);
            }}
            className="w-full border px-2 py-1 rounded-md"
          >
            {domicilios.map((d) => (
              <option key={d.id} value={d.id}>
                {(d.alias ? `${d.alias} — ` : "") + `${d.calle} ${d.numero}, ${d.ciudad}`}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => setMostrarFormulario(true)} className="text-amber-700 font-medium hover:underline text-xs">
            Añadir nueva dirección
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-gray-600">Todavía no tenés direcciones guardadas.</p>
          <button
            type="button"
            onClick={() => setMostrarFormulario(true)}
            className="bg-mostaza hover:bg-amber-300 text-carbon text-xs px-3 py-1.5 rounded-md"
          >
            Agregar dirección
          </button>
        </div>
      )}

      {mostrarFormulario && (
        <FormularioDireccion
          inicial={null}
          onClose={() => setMostrarFormulario(false)}
          onGuardado={(nuevo) => {
            setDomicilios((prev) => [...prev, nuevo]);
            onSeleccionar(nuevo);
            setMostrarFormulario(false);
          }}
        />
      )}

      {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default SelectorDomicilio;
