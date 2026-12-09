import { useState } from "react";
import { createPortal } from "react-dom";
import { MdClose, MdOutlineAccountCircle } from "react-icons/md";
import { decodeToken, getToken, mensajeDeError } from "../api/client";
import { DialogoConfirmar } from "./DialogoConfirmar";
import {
  desactivarEmpleado,
  editarEmpleado,
  reactivarEmpleado,
  type Empleado,
  type RolApi,
} from "../services/empleadoService";

// Cargos que ofrece el enunciado (historia #16/#17). "Empleado" (genérico, de cuentas viejas) solo
// aparece si es el cargo actual, para no forzar a cambiarlo al editar otra cosa.
const CARGOS: { valor: RolApi; texto: string }[] = [
  { valor: "REPARTIDOR", texto: "Repartidor" },
  { valor: "CAJERO", texto: "Cajero" },
  { valor: "COCINERO", texto: "Cocinero" },
  { valor: "ADMIN", texto: "Administrador" },
];
const TELEFONO = /^\+?[0-9 ()-]{7,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Diálogo "Editar Empleado" (historia #17, figura 46): cargo, email y teléfono con "Actualizar";
// "Deshabilitar"/"Habilitar" para la baja lógica. Al terminar avisa con el mensaje del enunciado.
export const DialogoEditarEmpleado = ({
  empleado,
  onClose,
  onListo,
}: {
  empleado: Empleado;
  onClose: () => void;
  onListo: (mensaje: string) => void;
}) => {
  const [email, setEmail] = useState(empleado.email ?? "");
  const [telefono, setTelefono] = useState(empleado.telefono ?? "");
  const [cargo, setCargo] = useState<RolApi>(empleado.cargo);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Confirmación Sí/No antes de deshabilitar o habilitar la cuenta.
  const [confirmarBaja, setConfirmarBaja] = useState(false);

  // La propia cuenta: no se puede cambiar el cargo ni deshabilitar (el backend también lo rechaza).
  const esPropia = decodeToken(getToken() ?? "")?.id === empleado.id;

  const errores = {
    email: !email.trim() ? "El email es obligatorio" : !EMAIL.test(email.trim()) ? "El email no tiene un formato válido" : null,
    telefono: !telefono.trim()
      ? "El teléfono es obligatorio"
      : !TELEFONO.test(telefono.trim())
        ? "Solo números, espacios, guiones y un + al inicio (7 a 20 caracteres)"
        : null,
  };
  const valido = !errores.email && !errores.telefono;
  const cambio =
    email.trim().toLowerCase() !== (empleado.email ?? "").toLowerCase() ||
    telefono.trim() !== (empleado.telefono ?? "") ||
    cargo !== empleado.cargo;

  const opciones = CARGOS.some((c) => c.valor === empleado.cargo)
    ? CARGOS
    : [{ valor: empleado.cargo, texto: "Empleado (sin cargo)" }, ...CARGOS];

  const ejecutar = async (accion: () => Promise<unknown>) => {
    setGuardando(true);
    setError(null);
    try {
      await accion();
      onListo("Se ha actualizado el usuario con éxito");
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const campo = "w-full border-b border-gray-400 focus:border-gray-800 outline-none py-1 text-sm bg-transparent";
  const etiqueta = "block text-xs text-gray-500";

  return createPortal(
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[10002] px-4">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (valido && cambio && !guardando)
            ejecutar(() => editarEmpleado(empleado.id, { email: email.trim(), telefono: telefono.trim(), rol: cargo }));
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-editar-empleado"
        className="bg-white rounded-xl shadow-xl w-full max-w-md text-black overflow-hidden"
      >
        <div className="flex items-center justify-between bg-gray-200 px-6 py-4">
          <h2 id="titulo-editar-empleado" className="text-xl text-gray-700">
            Editar Empleado
          </h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-600 hover:text-black">
            <MdClose className="text-2xl" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="flex items-center gap-2 text-lg text-gray-700">
            <MdOutlineAccountCircle aria-hidden="true" /> Formulario de edición
          </p>
          <p className="text-sm text-gray-600 -mt-2">
            {empleado.nombre} {empleado.apellido} · {empleado.activo ? "Activo" : "Deshabilitado"}
          </p>

          <label className="block">
            <span className={etiqueta}>Correo electrónico*</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
            {errores.email && <p className="text-xs text-red-600 mt-0.5" role="alert">{errores.email}</p>}
          </label>

          <label className="block">
            <span className={etiqueta}>Teléfono*</span>
            <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} className={campo} />
            {errores.telefono && <p className="text-xs text-red-600 mt-0.5" role="alert">{errores.telefono}</p>}
          </label>

          <label className="block">
            <span className={etiqueta}>Cargo*</span>
            <select
              value={cargo}
              onChange={(e) => setCargo(e.target.value as RolApi)}
              disabled={esPropia}
              className="w-full border border-gray-400 rounded-md px-2 py-1.5 text-sm mt-1 bg-white disabled:bg-gray-100"
            >
              {opciones.map((c) => (
                <option key={c.valor} value={c.valor}>
                  {c.texto}
                </option>
              ))}
            </select>
            {esPropia && <p className="text-xs text-gray-500 mt-0.5">No podés cambiar tu propio cargo.</p>}
          </label>

          <p className="text-xs text-gray-500">
            La contraseña la cambia cada empleado desde "Mi perfil". Un cambio de cargo rige desde su próxima acción en el sistema.
          </p>

          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            {!esPropia &&
              (empleado.activo ? (
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => setConfirmarBaja(true)}
                  className="border border-red-400 text-red-700 rounded-md px-4 py-1.5 text-sm font-semibold hover:bg-red-50 disabled:opacity-60"
                >
                  DESHABILITAR
                </button>
              ) : (
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => setConfirmarBaja(true)}
                  className="border border-green-600 text-green-700 rounded-md px-4 py-1.5 text-sm font-semibold hover:bg-green-50 disabled:opacity-60"
                >
                  HABILITAR
                </button>
              ))}
            <button
              type="submit"
              disabled={!valido || !cambio || guardando}
              className="bg-gray-700 hover:bg-gray-800 text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {guardando ? "Guardando..." : "ACTUALIZAR"}
            </button>
          </div>
        </div>
      </form>
      {confirmarBaja && (
        <DialogoConfirmar
          titulo={empleado.activo ? "¿Deshabilitar la cuenta?" : "¿Habilitar la cuenta?"}
          textoSi={empleado.activo ? "Sí, deshabilitar" : "Sí, habilitar"}
          peligroso={empleado.activo}
          onCancelar={() => setConfirmarBaja(false)}
          onConfirmar={async () => {
            setConfirmarBaja(false);
            await ejecutar(() => (empleado.activo ? desactivarEmpleado(empleado.id) : reactivarEmpleado(empleado.id)));
          }}
        >
          {empleado.activo
            ? `${empleado.nombre} ${empleado.apellido} no va a poder ingresar al sistema hasta que lo vuelvas a habilitar.`
            : `${empleado.nombre} ${empleado.apellido} va a poder volver a ingresar al sistema.`}
        </DialogoConfirmar>
      )}
    </div>,
    document.getElementById("modal-root")!
  );
};

export default DialogoEditarEmpleado;
