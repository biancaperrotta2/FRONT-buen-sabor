import { useCallback, useEffect, useState } from "react";
import Footer from "../components/Footer";
import { createPortal } from "react-dom";
import { MdClose, MdDelete, MdEdit, MdHome, MdOutlineLocationOn, MdOutlineWorkOutline } from "react-icons/md";
import Header from "../components/Header";
import FormularioDireccion from "../components/FormularioDireccion";
import SnackBar from "../components/SnackBar";
import { mensajeDeError } from "../api/client";
import { eliminarDomicilio, misDomicilios, type Domicilio } from "../services/pedidoService";

// Ícono de la tarjeta según el alias, como en la figura 12 (Casa, Trabajo, Otro).
const iconoDe = (alias: string | null) => {
  const a = (alias ?? "").toLowerCase();
  if (a.includes("casa") || a.includes("hogar")) return MdHome;
  if (a.includes("trabajo") || a.includes("oficina")) return MdOutlineWorkOutline;
  return MdOutlineLocationOn;
};

const lineaDe = (d: Domicilio) =>
  [
    `${d.calle} ${d.numero}${d.piso ? `, piso ${d.piso}` : ""}${d.departamento ? ` depto. ${d.departamento}` : ""}`,
    d.localidad,
    d.ciudad,
    "Mendoza",
  ]
    .filter(Boolean)
    .join(", ");

// "Mis direcciones" (historia #7): tarjetas con Editar / Eliminar, estado vacío y diálogos.
const MisDirecciones = () => {
  const [direcciones, setDirecciones] = useState<Domicilio[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enFormulario, setEnFormulario] = useState<Domicilio | "nueva" | null>(null);
  const [aEliminar, setAEliminar] = useState<Domicilio | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [snack, setSnack] = useState<string | null>(null);
  const cerrarSnack = useCallback(() => setSnack(null), []);

  const cargar = () =>
    misDomicilios()
      .then((lista) => {
        setDirecciones(lista);
        setError(null);
      })
      .catch((e) => setError(mensajeDeError(e)));

  useEffect(() => {
    cargar();
  }, []);

  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await eliminarDomicilio(aEliminar.id);
      setAEliminar(null);
      setSnack("Se eliminó la dirección");
      cargar();
    } catch (e) {
      setErrorEliminar(mensajeDeError(e));
    } finally {
      setEliminando(false);
    }
  };

  const botonAgregar = (
    <button
      onClick={() => setEnFormulario("nueva")}
      className="bg-gray-600 hover:bg-gray-700 text-white text-sm font-semibold px-4 py-1.5 rounded-md"
    >
      Agregar dirección
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <div className="pt-32 px-4 sm:px-6 max-w-4xl mx-auto pb-16">
        <section className="bg-white border border-gray-300 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-3 bg-gray-100 border-b border-gray-300 px-5 py-3">
            <h1 className="text-xl text-gray-700 font-semibold">Mis direcciones</h1>
            {direcciones && direcciones.length > 0 && botonAgregar}
          </div>

          <div className="p-4 sm:p-5">
            {error && <p className="text-red-600 text-sm">{error}</p>}
            {!direcciones && !error && <p className="text-gray-500 text-sm">Cargando...</p>}

            {direcciones && direcciones.length === 0 && (
              <div className="py-16 flex flex-col items-center gap-3 text-center">
                <p className="text-xl text-gray-600">Aún no has agregado ninguna dirección</p>
                {botonAgregar}
              </div>
            )}

            {direcciones && direcciones.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {direcciones.map((d) => {
                  const Icono = iconoDe(d.alias);
                  return (
                    <article key={d.id} className="border border-gray-400 rounded-xl p-4 flex flex-col gap-3">
                      <div>
                        <h2 className="flex items-center gap-2 text-lg text-gray-800 font-semibold">
                          <Icono aria-hidden="true" className="text-xl" /> {d.alias || "Dirección"}
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">{lineaDe(d)}</p>
                        {d.aclaraciones && <p className="text-xs text-gray-500 mt-1">{d.aclaraciones}</p>}
                        <p className="text-xs text-gray-500 mt-1">
                          Envío: ${d.costoEnvio.toLocaleString("es-AR")}
                          {d.latitud == null && " · Sin ubicación en el mapa: editala para marcarla"}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-auto">
                        <button
                          onClick={() => setEnFormulario(d)}
                          className="flex items-center justify-center gap-1 border border-gray-500 rounded-full py-1 text-sm hover:bg-gray-100"
                        >
                          <MdEdit aria-hidden="true" /> Editar
                        </button>
                        <button
                          onClick={() => {
                            setErrorEliminar(null);
                            setAEliminar(d);
                          }}
                          className="flex items-center justify-center gap-1 border border-gray-500 rounded-full py-1 text-sm hover:bg-red-50 hover:border-red-500 hover:text-red-700"
                        >
                          <MdDelete aria-hidden="true" /> Eliminar
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {enFormulario && (
        <FormularioDireccion
          inicial={enFormulario === "nueva" ? null : enFormulario}
          onClose={() => setEnFormulario(null)}
          onGuardado={() => {
            setSnack(enFormulario === "nueva" ? "Se agregó la dirección" : "Se actualizó la dirección");
            setEnFormulario(null);
            cargar();
          }}
        />
      )}

      {aEliminar &&
        createPortal(
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[10002] px-4">
            <div role="alertdialog" aria-modal="true" aria-labelledby="titulo-confirmar" className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-black">
              <div className="flex items-center justify-between mb-3">
                <h2 id="titulo-confirmar" className="font-semibold text-gray-700">Confirmar</h2>
                <button onClick={() => setAEliminar(null)} aria-label="Cerrar" className="text-gray-600 hover:text-black">
                  <MdClose className="text-xl" />
                </button>
              </div>
              <p className="text-xl text-center text-gray-800">¿Estás seguro?</p>
              <p className="text-sm text-center text-gray-600 mt-1">
                Se eliminará "{aEliminar.alias || `${aEliminar.calle} ${aEliminar.numero}`}". ¡No podrás revertir esto!
              </p>
              {errorEliminar && (
                <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2 mt-3">
                  {errorEliminar}
                </p>
              )}
              <div className="flex justify-center gap-2 mt-5">
                <button onClick={() => setAEliminar(null)} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
                  No, gracias
                </button>
                <button
                  onClick={confirmarEliminar}
                  disabled={eliminando}
                  className="bg-gray-700 hover:bg-gray-800 text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-60"
                >
                  {eliminando ? "Eliminando..." : "Sí, continuar"}
                </button>
              </div>
            </div>
          </div>,
          document.getElementById("modal-root")!
        )}

      <SnackBar mensaje={snack} onCerrar={cerrarSnack} />
      {/* Pie de página en todas las páginas del cliente (historia #3.1). */}
      <div className="mt-auto">
        <Footer />
      </div>
    </div>
  );
};

export default MisDirecciones;
