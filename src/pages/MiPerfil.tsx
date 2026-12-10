import { useCallback, useEffect, useState } from "react";
import Footer from "../components/Footer";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { MdClose, MdEdit, MdPerson } from "react-icons/md";
import Header from "../components/Header";
import SnackBar from "../components/SnackBar";
import { mensajeDeError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  actualizarDatos,
  cambiarContrasena,
  cambiarEmail,
  cambiarTelefono,
  obtenerPerfil,
  type Perfil, eliminarCuenta } from "../services/perfilService";

const TELEFONO = /^\+?[0-9 ()-]{7,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MSJ_TELEFONO = "Solo números, espacios, guiones y un + al inicio (7 a 20 caracteres)";

// Pantalla de inicio de cada rol, para el botón "Volver" del perfil de un empleado.
const INICIO_POR_ROL: Record<string, string> = {
  ADMIN: "/admin",
  COCINERO: "/cocina",
  CAJERO: "/caja",
  REPARTIDOR: "/repartidor",
};

type Dialogo = "email" | "contrasena" | "telefono" | "eliminar" | null;

// "Mi perfil". Cliente (historia #6): edita nombre, apellido y teléfono con "Guardar cambios";
// email y contraseña por diálogo. Empleado (historias #31 a #33): ve nombre y email; cambia
// teléfono y contraseña por diálogo.
const MiPerfil = () => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [snack, setSnack] = useState<string | null>(null);
  const cerrarSnack = useCallback(() => setSnack(null), []);

  useEffect(() => {
    obtenerPerfil().then(setPerfil).catch((e) => setErrorCarga(mensajeDeError(e)));
  }, []);

  const contenido = (
    <section className="bg-white border border-gray-300 rounded-xl overflow-hidden">
      <h1 className="bg-gray-100 border-b border-gray-300 px-5 py-3 text-xl text-gray-700 font-semibold">
        {perfil?.esCliente === false ? "Mi Perfil" : "Editar Perfil"}
      </h1>
      <div className="p-5 sm:p-8 flex flex-col sm:flex-row gap-6">
        <span className="w-28 h-28 rounded-full bg-gray-200 flex items-center justify-center shrink-0 self-center sm:self-start" aria-hidden="true">
          <MdPerson className="text-7xl text-gray-400" />
        </span>
        <div className="flex-1 min-w-0">
          {errorCarga && <p className="text-red-600 text-sm">{errorCarga}</p>}
          {!perfil && !errorCarga && <p className="text-gray-500 text-sm">Cargando...</p>}
          {perfil &&
            (perfil.esCliente ? (
              <FormularioCliente perfil={perfil} onGuardado={(p) => { setPerfil(p); setSnack("La información se actualizó con éxito"); }} onDialogo={setDialogo} />
            ) : (
              <VistaEmpleado perfil={perfil} onDialogo={setDialogo} />
            ))}
        </div>
      </div>
      {perfil && perfil.rol !== "ADMIN" && (
        <div className="border-t border-gray-200 px-5 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-gray-800">Eliminar cuenta</p>
            <p className="text-xs text-gray-500">Tu cuenta se da de baja y no vas a poder volver a ingresar con ella.</p>
          </div>
          <button
            type="button"
            onClick={() => setDialogo("eliminar")}
            className="self-start sm:self-auto border border-red-600 text-red-700 rounded-md px-4 py-1.5 text-sm font-semibold hover:bg-red-50"
          >
            Eliminar cuenta
          </button>
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {perfil?.esCliente === false || (usuario && usuario.rol !== "CLIENTE") ? (
        <>
          <header className="bg-black text-white px-6 py-4 flex items-center justify-between gap-3">
            <span className="font-bold text-lg">EL BUEN SABOR</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(INICIO_POR_ROL[usuario?.rol ?? ""] ?? "/")}
                className="text-sm border border-white/40 rounded px-3 py-1 hover:bg-white hover:text-black transition"
              >
                Volver al panel
              </button>
              <button
                onClick={() => {
                  logout("/loginemail");
                  navigate("/loginemail");
                }}
                className="text-sm border border-white/40 rounded px-3 py-1 hover:bg-white hover:text-black transition"
              >
                Cerrar sesión
              </button>
            </div>
          </header>
          <div className="px-4 sm:px-6 max-w-3xl mx-auto py-10">{contenido}</div>
        </>
      ) : (
        <>
          <Header />
          <div className="pt-32 px-4 sm:px-6 max-w-3xl mx-auto pb-16">{contenido}</div>
        </>
      )}

      {perfil && dialogo === "email" && (
        <DialogoEmail
          perfil={perfil}
          onClose={() => setDialogo(null)}
          onListo={(p) => {
            setPerfil(p);
            setDialogo(null);
            setSnack("Se ha actualizado el email");
          }}
        />
      )}
      {perfil && dialogo === "contrasena" && (
        <DialogoContrasena
          perfil={perfil}
          onClose={() => setDialogo(null)}
          onListo={() => {
            setDialogo(null);
            setSnack("Se ha actualizado la contraseña");
          }}
        />
      )}
      {perfil && dialogo === "telefono" && (
        <DialogoTelefono
          perfil={perfil}
          onClose={() => setDialogo(null)}
          onListo={(p) => {
            setPerfil(p);
            setDialogo(null);
            setSnack("Se ha actualizado el teléfono");
          }}
        />
      )}

      {perfil && dialogo === "eliminar" && (
        <DialogoEliminarCuenta
          perfil={perfil}
          onClose={() => setDialogo(null)}
          onListo={() => {
            setDialogo(null);
            logout("/");
            navigate("/");
          }}
        />
      )}

      <SnackBar mensaje={snack} onCerrar={cerrarSnack} />
      {usuario?.rol === "CLIENTE" && (
        <div className="mt-auto">
          <Footer />
        </div>
      )}
    </div>
  );
};

// ---------- piezas ----------

const ETIQUETA = "block text-xs text-gray-500";
const CAMPO = "w-full border-b border-gray-400 focus:border-gray-800 outline-none py-1 text-sm bg-transparent";

const ErrorCampo = ({ texto }: { texto: string | null }) =>
  texto ? (
    <p className="text-xs text-red-600 mt-0.5" role="alert">
      {texto}
    </p>
  ) : null;

// Campo de solo lectura con botón "Editar" a la derecha (figuras 10 y 71).
const CampoConEditar = ({
  etiqueta,
  valor,
  onEditar,
  nota,
}: {
  etiqueta: string;
  valor: string;
  onEditar?: () => void;
  nota?: string;
}) => (
  <div>
    <span className={ETIQUETA}>{etiqueta}</span>
    <div className="flex items-end gap-3">
      <p className="flex-1 min-w-0 border-b border-gray-300 py-1 text-sm text-gray-700 truncate">{valor}</p>
      {onEditar && (
        <button
          type="button"
          onClick={onEditar}
          className="flex items-center gap-1 text-xs border border-gray-400 rounded px-2 py-1 hover:bg-gray-100 shrink-0"
        >
          <MdEdit aria-hidden="true" /> Editar
        </button>
      )}
    </div>
    {nota && <p className="text-xs text-gray-500 mt-0.5">{nota}</p>}
  </div>
);

const NOTA_GOOGLE = "Tu cuenta ingresa con Google: esto se administra desde tu cuenta de Google.";

const FormularioCliente = ({
  perfil,
  onGuardado,
  onDialogo,
}: {
  perfil: Perfil;
  onGuardado: (p: Perfil) => void;
  onDialogo: (d: Dialogo) => void;
}) => {
  const [nombre, setNombre] = useState(perfil.nombre ?? "");
  const [apellido, setApellido] = useState(perfil.apellido ?? "");
  const [telefono, setTelefono] = useState(perfil.telefono ?? "");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errores = {
    nombre: !nombre.trim() ? "El nombre es obligatorio" : nombre.length > 60 ? "Máximo 60 caracteres" : null,
    apellido: !apellido.trim() ? "El apellido es obligatorio" : apellido.length > 60 ? "Máximo 60 caracteres" : null,
    telefono: !telefono.trim() ? "El teléfono es obligatorio" : !TELEFONO.test(telefono.trim()) ? MSJ_TELEFONO : null,
  };
  const valido = !errores.nombre && !errores.apellido && !errores.telefono;
  const cambio =
    nombre.trim() !== (perfil.nombre ?? "") || apellido.trim() !== (perfil.apellido ?? "") || telefono.trim() !== (perfil.telefono ?? "");

  const cancelar = () => {
    setNombre(perfil.nombre ?? "");
    setApellido(perfil.apellido ?? "");
    setTelefono(perfil.telefono ?? "");
    setError(null);
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido || !cambio) return;
    setGuardando(true);
    setError(null);
    try {
      onGuardado(await actualizarDatos({ nombre: nombre.trim(), apellido: apellido.trim(), telefono: telefono.trim() }));
    } catch (err) {
      setError(`No se pudo actualizar la información: ${mensajeDeError(err)}`);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={guardar} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className={ETIQUETA}>Nombre*</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={CAMPO} />
          <ErrorCampo texto={errores.nombre} />
        </label>
        <label className="block">
          <span className={ETIQUETA}>Apellido*</span>
          <input value={apellido} onChange={(e) => setApellido(e.target.value)} className={CAMPO} />
          <ErrorCampo texto={errores.apellido} />
        </label>
      </div>
      <label className="block">
        <span className={ETIQUETA}>Teléfono*</span>
        <input value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="tel" className={CAMPO} />
        <ErrorCampo texto={errores.telefono} />
      </label>
      <CampoConEditar
        etiqueta="Email*"
        valor={perfil.email}
        onEditar={perfil.cuentaGoogle ? undefined : () => onDialogo("email")}
        nota={perfil.cuentaGoogle ? NOTA_GOOGLE : undefined}
      />
      <CampoConEditar
        etiqueta="Contraseña*"
        valor="••••••••"
        onEditar={perfil.cuentaGoogle ? undefined : () => onDialogo("contrasena")}
        nota={perfil.cuentaGoogle ? NOTA_GOOGLE : undefined}
      />
      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={cancelar}
          disabled={!cambio || guardando}
          className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={!valido || !cambio || guardando}
          className="bg-gray-700 hover:bg-gray-800 text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
};

const VistaEmpleado = ({ perfil, onDialogo }: { perfil: Perfil; onDialogo: (d: Dialogo) => void }) => (
  <div className="space-y-4">
    <CampoConEditar etiqueta="Nombre" valor={`${perfil.nombre ?? ""} ${perfil.apellido ?? ""}`.trim()} />
    <CampoConEditar etiqueta="Email" valor={perfil.email} />
    <CampoConEditar etiqueta="Teléfono" valor={perfil.telefono || "Sin cargar"} onEditar={() => onDialogo("telefono")} />
    <CampoConEditar etiqueta="Contraseña" valor="••••••••" onEditar={() => onDialogo("contrasena")} />
    <p className="text-xs text-gray-500">El nombre y el email los cambia el administrador desde Empleados.</p>
  </div>
);

// ---------- diálogos (figuras x, 11, 72 y 73) ----------

const Marco = ({
  titulo,
  onClose,
  onSubmit,
  puedeGuardar,
  guardando,
  error,
  children,
  textoGuardar = "Guardar cambios",
  peligro = false,
}: {
  textoGuardar?: string;
  peligro?: boolean;
  titulo: string;
  onClose: () => void;
  onSubmit: () => void;
  puedeGuardar: boolean;
  guardando: boolean;
  error: string | null;
  children: React.ReactNode;
}) =>
  createPortal(
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[10002] px-4">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (puedeGuardar && !guardando) onSubmit();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-dialogo-perfil"
        className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-black space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 id="titulo-dialogo-perfil" className="text-lg font-semibold text-gray-800">
            {titulo}
          </h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-600 hover:text-black">
            <MdClose className="text-2xl" />
          </button>
        </div>
        {children}
        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!puedeGuardar || guardando}
            className={`${peligro ? "bg-red-600 hover:bg-red-700" : "bg-gray-700 hover:bg-gray-800"} text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {guardando ? "Guardando..." : textoGuardar}
          </button>
        </div>
      </form>
    </div>,
    document.getElementById("modal-root")!
  );

function useEnvio() {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const enviar = async (accion: () => Promise<void>, prefijo: string) => {
    setGuardando(true);
    setError(null);
    try {
      await accion();
    } catch (e) {
      setError(`${prefijo}: ${mensajeDeError(e)}`);
    } finally {
      setGuardando(false);
    }
  };
  return { guardando, error, enviar };
}

const DialogoEmail = ({ perfil, onClose, onListo }: { perfil: Perfil; onClose: () => void; onListo: (p: Perfil) => void }) => {
  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const { guardando, error, enviar } = useEnvio();
  const errorEmail = !email.trim()
    ? null
    : !EMAIL.test(email.trim())
      ? "El email no tiene un formato válido"
      : email.trim().toLowerCase() === perfil.email.toLowerCase()
        ? "Ese ya es tu email actual"
        : null;
  const puede = !!email.trim() && !errorEmail && !!contrasena;

  return (
    <Marco
      titulo="Editar email"
      onClose={onClose}
      puedeGuardar={puede}
      guardando={guardando}
      error={error}
      onSubmit={() =>
        enviar(async () => onListo(await cambiarEmail(perfil, email.trim(), contrasena)), "Ocurrió un error al cambiar el email")
      }
    >
      <label className="block">
        <span className={ETIQUETA}>Nuevo email*</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={CAMPO} />
        <ErrorCampo texto={errorEmail} />
      </label>
      <label className="block">
        <span className={ETIQUETA}>Contraseña*</span>
        <input type="password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} autoComplete="current-password" className={CAMPO} />
      </label>
    </Marco>
  );
};

const DialogoContrasena = ({ perfil, onClose, onListo }: { perfil: Perfil; onClose: () => void; onListo: () => void }) => {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const { guardando, error, enviar } = useEnvio();
  const errorNueva = !nueva ? null : nueva.length < 6 ? "Al menos 6 caracteres" : nueva === actual ? "Tiene que ser distinta de la actual" : null;
  const errorConfirmacion = !confirmacion ? null : confirmacion !== nueva ? "No coincide con la nueva contraseña" : null;
  const puede = !!actual && !!nueva && !!confirmacion && !errorNueva && !errorConfirmacion;

  return (
    <Marco
      titulo="Editar contraseña"
      onClose={onClose}
      puedeGuardar={puede}
      guardando={guardando}
      error={error}
      onSubmit={() =>
        enviar(async () => {
          await cambiarContrasena(perfil, actual, nueva, confirmacion);
          onListo();
        }, "Ocurrió un error al cambiar la contraseña")
      }
    >
      <label className="block">
        <span className={ETIQUETA}>Contraseña actual*</span>
        <input type="password" value={actual} onChange={(e) => setActual(e.target.value)} autoComplete="current-password" className={CAMPO} />
      </label>
      <label className="block">
        <span className={ETIQUETA}>Nueva contraseña*</span>
        <input type="password" value={nueva} onChange={(e) => setNueva(e.target.value)} autoComplete="new-password" className={CAMPO} />
        <ErrorCampo texto={errorNueva} />
      </label>
      <label className="block">
        <span className={ETIQUETA}>Confirmar nueva contraseña*</span>
        <input type="password" value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} autoComplete="new-password" className={CAMPO} />
        <ErrorCampo texto={errorConfirmacion} />
      </label>
    </Marco>
  );
};

const DialogoTelefono = ({ perfil, onClose, onListo }: { perfil: Perfil; onClose: () => void; onListo: (p: Perfil) => void }) => {
  const [actual, setActual] = useState("");
  const [telefono, setTelefono] = useState("");
  const { guardando, error, enviar } = useEnvio();
  const errorTelefono = !telefono.trim() ? null : !TELEFONO.test(telefono.trim()) ? MSJ_TELEFONO : null;
  const puede = !!actual && !!telefono.trim() && !errorTelefono;

  return (
    <Marco
      titulo="Editar teléfono"
      onClose={onClose}
      puedeGuardar={puede}
      guardando={guardando}
      error={error}
      onSubmit={() =>
        enviar(async () => onListo(await cambiarTelefono(perfil, telefono.trim(), actual)), "Ocurrió un error al cambiar el teléfono")
      }
    >
      <label className="block">
        <span className={ETIQUETA}>Contraseña actual*</span>
        <input type="password" value={actual} onChange={(e) => setActual(e.target.value)} autoComplete="current-password" className={CAMPO} />
      </label>
      <label className="block">
        <span className={ETIQUETA}>Nuevo teléfono*</span>
        <input value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="tel" className={CAMPO} />
        <ErrorCampo texto={errorTelefono} />
      </label>
    </Marco>
  );
};

const DialogoEliminarCuenta = ({ perfil, onClose, onListo }: { perfil: Perfil; onClose: () => void; onListo: () => void }) => {
  const [actual, setActual] = useState("");
  const { guardando, error, enviar } = useEnvio();
  const puede = perfil.cuentaGoogle || !!actual;

  return (
    <Marco
      titulo="¿Eliminar tu cuenta?"
      onClose={onClose}
      puedeGuardar={puede}
      guardando={guardando}
      error={error}
      textoGuardar="Eliminar mi cuenta"
      peligro
      onSubmit={() =>
        enviar(async () => {
          await eliminarCuenta(perfil, actual);
          onListo();
        }, "No se pudo eliminar la cuenta")
      }
    >
      <p className="text-sm text-gray-700">
        Tu cuenta se da de baja y se cierra la sesión. {perfil.esCliente ? "Tus pedidos y facturas anteriores se conservan." : "Tu historial de trabajo se conserva."}{" "}
        Si te arrepentís, el administrador puede reactivarla.
      </p>
      {perfil.cuentaGoogle ? (
        <p className="text-xs text-gray-500">Tu cuenta ingresa con Google, así que no hace falta contraseña.</p>
      ) : (
        <label className="block">
          <span className={ETIQUETA}>Contraseña actual*</span>
          <input type="password" value={actual} onChange={(e) => setActual(e.target.value)} autoComplete="current-password" className={CAMPO} />
        </label>
      )}
    </Marco>
  );
};

export default MiPerfil;
