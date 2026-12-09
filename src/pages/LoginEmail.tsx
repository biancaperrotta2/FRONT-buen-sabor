import type { FC } from "react";
import { SelloBuenSabor } from "../components/Logo";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import { panelDelRol } from "../utils/rutasPorRol";
import { validarContrasenaIngreso, validarEmail } from "../utils/validaciones";
import CampoFormulario from "../components/CampoFormulario";
import { useTrasIngreso } from "../hooks/useTrasIngreso";

// Ingreso con email y contraseña (historia #5, figura 8). Lo usan clientes y empleados: el
// empleado va a su panel, el cliente ve "¡Bienvenido!" para elegir la dirección de envío.
const LoginEmail: FC = () => {
  const navigate = useNavigate();
  const { usuario, cargando: cargandoSesion, login, loginConFirebase } = useAuth();
  const { trasIngresar, elementos } = useTrasIngreso();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tocados, setTocados] = useState({ email: false, password: false });
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const errores = { email: validarEmail(email), password: validarContrasenaIngreso(password) };
  const valido = !errores.email && !errores.password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido) {
      setTocados({ email: true, password: true });
      return;
    }
    setError(null);
    setCargando(true);
    try {
      trasIngresar(await login(email.trim(), password));
    } catch (err) {
      // 403 = credenciales correctas pero cuenta desactivada: no hay nada que reintentar.
      if (err instanceof ApiError && err.status === 403) {
        setError(err.message);
        setCargando(false);
        return;
      }
      // Si el login normal falla, puede ser un usuario que reseteó su contraseña con Firebase
      // (esa contraseña ya no está en nuestra base): se reintenta por ese camino antes de
      // mostrar el error final.
      try {
        trasIngresar(await loginConFirebase(email.trim(), password));
      } catch {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          setError("No pudimos iniciar sesión: el email o la contraseña son incorrectos.");
        } else {
          setError("No pudimos iniciar sesión: hubo un problema de conexión con el servidor. Intentá de nuevo más tarde.");
        }
      }
    } finally {
      setCargando(false);
    }
  };

  // Un empleado con la sesión ya abierta no necesita volver a loguearse.
  const panel = !cargandoSesion ? panelDelRol(usuario?.rol) : null;
  if (panel) return <Navigate to={panel} replace />;

  return (
    <div className="flex min-h-screen">
      {/* Imagen lado izquierdo */}
      <div className="w-1/2 hidden lg:flex relative">
        <img src="assets/img/burgerRegistro.jpg" alt="Hamburguesa" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 z-10" />
        <div className="absolute text-white text-center px-6 z-20 m-auto top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="flex flex-col items-center gap-5">
            <SelloBuenSabor className="h-20 w-20" />
            <h1 className="titulo-cartel text-5xl">
              El Buen Sabor
              <span className="mt-2 block text-3xl text-mostaza">Casero &amp; delicioso</span>
            </h1>
          </div>
        </div>
      </div>

      {/* Formulario lado derecho */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 sm:px-12 py-12">
        <div className="max-w-md w-full space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 leading-snug">
            ¡Qué alegría verte <br /> de nuevo por aquí!
          </h2>
          <p className="text-sm text-gray-600">Ingresá tus datos y disfrutá de beneficios infinitos</p>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <CampoFormulario
              etiqueta="Email"
              type="email"
              autoComplete="email"
              placeholder="nombre@correo.com"
              valor={email}
              onCambio={setEmail}
              error={errores.email}
              tocado={tocados.email}
              onTocar={() => setTocados((t) => ({ ...t, email: true }))}
            />
            <CampoFormulario
              etiqueta="Contraseña"
              type="password"
              autoComplete="current-password"
              valor={password}
              onCambio={setPassword}
              error={errores.password}
              tocado={tocados.password}
              onTocar={() => setTocados((t) => ({ ...t, password: true }))}
            />

            {error && (
              <p role="alert" className="rounded-md bg-red-50 border border-red-300 text-red-700 text-sm px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!valido || cargando}
              className="w-full bg-mostaza text-carbon font-medium py-2 rounded-md hover:bg-amber-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cargando ? "Ingresando..." : "Ingresar"}
            </button>
          </form>

          <div className="text-sm text-center pt-2 space-y-2">
            <p>
              <button
                type="button"
                onClick={() => navigate("/recuperarcontrasena", { state: { email } })}
                className="text-amber-700 font-medium hover:underline"
              >
                Olvidé mi contraseña
              </button>
            </p>
            <p>
              ¿No tenés cuenta?{" "}
              <button type="button" onClick={() => navigate("/registro")} className="text-amber-700 font-medium hover:underline">
                Registrate
              </button>
            </p>
          </div>
        </div>
      </div>
      {elementos}
    </div>
  );
};

export default LoginEmail;
