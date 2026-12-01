import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MdClose, MdMyLocation, MdSearch } from "react-icons/md";
import { mensajeDeError } from "../api/client";
import {
  agregarDomicilio,
  editarDomicilio,
  listarCiudades,
  type Ciudad,
  type Domicilio,
} from "../services/pedidoService";
import { buscarDireccion, MapaUbicacion, type Coordenadas } from "./MapaUbicacion";

// Diálogo "Agregar dirección" / "Editar dirección" (historia #7, figuras 14 y 15). Lo usan
// "Mis direcciones" y el carrito. El botón "Guardar" queda deshabilitado mientras falte algo
// obligatorio, y cada campo inválido dice por qué (criterio 8).
export const FormularioDireccion = ({
  inicial,
  onClose,
  onGuardado,
  titulo,
  textoGuardar = "Guardar",
  mostrarCancelar = true,
}: {
  inicial: Domicilio | null;
  onClose: () => void;
  onGuardado: (domicilio: Domicilio) => void;
  // Después del registro (historia #4, figura 7) se usa como "Agregá una dirección de envío" con
  // el botón "¡Empezar a comprar!" y sin "Cancelar" (se cierra con la X).
  titulo?: string;
  textoGuardar?: string;
  mostrarCancelar?: boolean;
}) => {
  const [ciudades, setCiudades] = useState<Ciudad[]>([]);
  const [calle, setCalle] = useState(inicial?.calle ?? "");
  const [numero, setNumero] = useState(inicial?.numero ?? "");
  const [piso, setPiso] = useState(inicial?.piso ?? "");
  const [depto, setDepto] = useState(inicial?.departamento ?? "");
  const [idCiudad, setIdCiudad] = useState<number | "">(inicial?.idCiudad ?? "");
  const [localidad, setLocalidad] = useState(inicial?.localidad ?? "");
  const [aclaraciones, setAclaraciones] = useState(inicial?.aclaraciones ?? "");
  const [alias, setAlias] = useState(inicial?.alias ?? "");
  const [coordenadas, setCoordenadas] = useState<Coordenadas | null>(
    inicial?.latitud != null && inicial?.longitud != null ? { latitud: inicial.latitud, longitud: inicial.longitud } : null
  );
  const [tocados, setTocados] = useState<Record<string, boolean>>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    listarCiudades()
      .then((lista) => setCiudades([...lista].sort((a, b) => a.nombre.localeCompare(b.nombre))))
      .catch(() => setError("No pudimos cargar las ciudades."));
  }, []);

  const errores: Record<string, string | null> = {
    coordenadas: coordenadas ? null : "Tocá en el mapa dónde queda la dirección",
    calle: !calle.trim() ? "La calle es obligatoria" : calle.length > 120 ? "Máximo 120 caracteres" : null,
    numero: !numero.trim() ? "El número es obligatorio" : numero.length > 10 ? "Máximo 10 caracteres" : null,
    piso: piso.length > 10 ? "Máximo 10 caracteres" : null,
    depto: depto.length > 10 ? "Máximo 10 caracteres" : null,
    ciudad: idCiudad === "" ? "Elegí una ciudad" : null,
    localidad: localidad.length > 80 ? "Máximo 80 caracteres" : null,
    aclaraciones: aclaraciones.length > 200 ? "Máximo 200 caracteres" : null,
    alias: !alias.trim() ? "Poné un nombre, por ejemplo Casa o Trabajo" : alias.length > 40 ? "Máximo 40 caracteres" : null,
  };
  const valido = Object.values(errores).every((e) => e === null);
  const tocar = (campo: string) => setTocados((t) => ({ ...t, [campo]: true }));
  const mensaje = (campo: string) =>
    tocados[campo] && errores[campo] ? (
      <p className="text-xs text-red-600 mt-0.5" role="alert">
        {errores[campo]}
      </p>
    ) : null;

  const ciudadElegida = ciudades.find((c) => c.id === idCiudad);

  const ubicarDireccion = async () => {
    if (!calle.trim() || !numero.trim() || !ciudadElegida) {
      setAviso("Completá calle, número y ciudad para ubicarla en el mapa.");
      return;
    }
    setBuscando(true);
    setAviso(null);
    try {
      const punto = await buscarDireccion(`${calle} ${numero}, ${ciudadElegida.nombre}, Mendoza, Argentina`);
      if (punto) {
        setCoordenadas(punto);
        tocar("coordenadas");
        setAviso("Revisá que el punto esté sobre tu casa; si no, tocá el lugar correcto en el mapa.");
      } else {
        setAviso("No encontramos esa dirección en el mapa. Marcala tocando el lugar.");
      }
    } catch {
      setAviso("No pudimos buscar la dirección. Marcala tocando el mapa.");
    } finally {
      setBuscando(false);
    }
  };

  const usarMiUbicacion = () => {
    if (!navigator.geolocation) {
      setAviso("Tu navegador no permite obtener la ubicación. Marcala tocando el mapa.");
      return;
    }
    setAviso(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoordenadas({
          latitud: Math.round(pos.coords.latitude * 1e6) / 1e6,
          longitud: Math.round(pos.coords.longitude * 1e6) / 1e6,
        });
        tocar("coordenadas");
      },
      () => setAviso("No pudimos obtener tu ubicación. Marcala tocando el mapa.")
    );
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setTocados(Object.fromEntries(Object.keys(errores).map((k) => [k, true])));
    if (!valido || !coordenadas || idCiudad === "") return;
    const datos = {
      calle: calle.trim(),
      numero: numero.trim(),
      piso: piso.trim() || undefined,
      nroDepto: depto.trim() || undefined,
      idCiudad,
      localidad: localidad.trim() || undefined,
      aclaraciones: aclaraciones.trim() || undefined,
      alias: alias.trim(),
      latitud: coordenadas.latitud,
      longitud: coordenadas.longitud,
    };
    setGuardando(true);
    setError(null);
    try {
      const guardado = inicial ? await editarDomicilio(inicial.id, datos) : await agregarDomicilio(datos);
      onGuardado(guardado);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const campo = "w-full border-b border-gray-400 focus:border-gray-800 outline-none py-1 text-sm bg-transparent";
  const etiqueta = "block text-xs text-gray-500";

  return createPortal(
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[10002] px-4 py-6">
      <form
        onSubmit={guardar}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-form-direccion"
        className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-full overflow-y-auto text-black"
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 id="titulo-form-direccion" className="text-lg font-semibold text-gray-800">
            {titulo ?? (inicial ? "Editar dirección" : "Agregar dirección")}
          </h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-600 hover:text-black">
            <MdClose className="text-2xl" />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div>
            <span className={etiqueta}>Coordenadas* — tocá en el mapa dónde queda</span>
            <div className="mt-1">
              <MapaUbicacion
                valor={coordenadas}
                onCambiar={(c) => {
                  setCoordenadas(c);
                  tocar("coordenadas");
                }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <button
                type="button"
                onClick={ubicarDireccion}
                disabled={buscando}
                className="flex items-center gap-1 text-xs border border-gray-400 rounded-full px-3 py-1 hover:bg-gray-100 disabled:opacity-60"
              >
                <MdSearch aria-hidden="true" /> {buscando ? "Buscando..." : "Ubicar la dirección escrita"}
              </button>
              <button
                type="button"
                onClick={usarMiUbicacion}
                className="flex items-center gap-1 text-xs border border-gray-400 rounded-full px-3 py-1 hover:bg-gray-100"
              >
                <MdMyLocation aria-hidden="true" /> Usar mi ubicación actual
              </button>
              {coordenadas && (
                <span className="text-xs text-gray-500">
                  {coordenadas.latitud}, {coordenadas.longitud}
                </span>
              )}
            </div>
            {aviso && <p className="text-xs text-amber-700 mt-1">{aviso}</p>}
            {mensaje("coordenadas")}
          </div>

          <label className="block">
            <span className={etiqueta}>Calle*</span>
            <input value={calle} onChange={(e) => setCalle(e.target.value)} onBlur={() => tocar("calle")} className={campo} />
            {mensaje("calle")}
          </label>

          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className={etiqueta}>Número*</span>
              <input value={numero} onChange={(e) => setNumero(e.target.value)} onBlur={() => tocar("numero")} className={campo} />
              {mensaje("numero")}
            </label>
            <label className="block">
              <span className={etiqueta}>Piso</span>
              <input value={piso} onChange={(e) => setPiso(e.target.value)} onBlur={() => tocar("piso")} className={campo} />
              {mensaje("piso")}
            </label>
            <label className="block">
              <span className={etiqueta}>Depto.</span>
              <input value={depto} onChange={(e) => setDepto(e.target.value)} onBlur={() => tocar("depto")} className={campo} />
              {mensaje("depto")}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className={etiqueta}>Ciudad*</span>
              <select
                value={idCiudad}
                onChange={(e) => setIdCiudad(e.target.value ? Number(e.target.value) : "")}
                onBlur={() => tocar("ciudad")}
                className="w-full border border-gray-400 rounded-md px-2 py-1.5 text-sm mt-1 bg-white"
              >
                <option value="">Seleccioná tu ciudad</option>
                {ciudades.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              {ciudadElegida && (
                <p className="text-xs text-gray-500 mt-0.5">Envío a {ciudadElegida.nombre}: ${ciudadElegida.costoEnvio.toLocaleString("es-AR")}</p>
              )}
              {mensaje("ciudad")}
            </label>
            <label className="block">
              <span className={etiqueta}>Localidad o barrio</span>
              <input
                value={localidad}
                onChange={(e) => setLocalidad(e.target.value)}
                onBlur={() => tocar("localidad")}
                placeholder="Ej. Luzuriaga"
                className={campo}
              />
              {mensaje("localidad")}
            </label>
          </div>

          <label className="block">
            <span className={etiqueta}>Aclaraciones</span>
            <input
              value={aclaraciones}
              onChange={(e) => setAclaraciones(e.target.value)}
              onBlur={() => tocar("aclaraciones")}
              placeholder="Ej. Casa con rejas negras"
              className={campo}
            />
            {mensaje("aclaraciones")}
          </label>

          <label className="block">
            <span className={etiqueta}>Alias*</span>
            <input
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              onBlur={() => tocar("alias")}
              placeholder="Ej. Casa, Trabajo"
              className={campo}
            />
            {mensaje("alias")}
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
              {error}
            </p>
          )}

          {!valido && (
            <p className="text-xs text-gray-500">
              Falta completar: {Object.values(errores).filter((e): e is string => e !== null).join(" · ")}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            {mostrarCancelar && (
              <button type="button" onClick={onClose} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
                Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={!valido || guardando}
              className="bg-gray-700 hover:bg-gray-800 text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {guardando ? "Guardando..." : textoGuardar}
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.getElementById("modal-root")!
  );
};

export default FormularioDireccion;
