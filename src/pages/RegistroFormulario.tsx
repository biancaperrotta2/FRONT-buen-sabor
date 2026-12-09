import type { FC } from "react";
import { SelloBuenSabor } from "../components/Logo";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCarrito } from "../context/CarritoContext";
import { apiFetchJson, ApiError } from "../api/client";
import type { Domicilio } from "../services/pedidoService";
import { validarContrasenaNueva, validarEmail, validarNombreCompleto, validarTelefono } from "../utils/validaciones";
import CampoFormulario from "../components/CampoFormulario";
import BotonGoogle from "../components/BotonGoogle";
import FormularioDireccion from "../components/FormularioDireccion";
import SnackBar from "../components/SnackBar";
import { useTrasIngreso } from "../hooks/useTrasIngreso";

type Campo = "nombreCompleto" | "telefono" | "email" | "password";

// Registro de clientes (historia #4, figuras 6 y 7): Nombre completo, Teléfono, Email y
// Contraseña. "Registrarme" queda deshabilitado mientras algún campo sea inválido. Al registrarse
// se inicia la sesión, se avisa con una alerta y se abre "Agregá una dirección de envío" con el
// botón "¡Empezar a comprar!" (la X lo saltea y va al catálogo con retiro en el local).
const RegistroFormulario: FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { setDomicilioSeleccionado, setTipoEntrega } = useCarrito();
  const google = useTrasIngreso();

  const [valores, setValores] = useState<Record<Campo, string>>({ nombreCompleto: "", telefono: "", email: "", password: "" });
  const [tocados, setTocados] = useState<Record<Campo, boolean>>({ nombreCompleto: false, telefono: false, email: false, password: false });
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [pedirDireccion, setPedirDireccion] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const errores: Record<Campo, string | null> = {
    nombreCompleto: validarNombreCompleto(valores.nombreCompleto),
    telefono: validarTelefono(valores.telefono),
    email: validarEmail(valores.email),
    password: validarContrasenaNueva(valores.password),
  };
  const valido = Object.values(errores).every((e) => e === null);

  const campo = (nombre: Campo) => ({
    valor: valores[nombre],
    onCambio: (v: string) => setValores((x) => ({ ...x, [nombre]: v })),
    error: errores[nombre],
    tocado: tocados[nombre],
    onTocar: () => setTocados((x) => ({ ...x, [nombre]: true })),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido) {
      setTocados({ nombreCompleto: true, telefono: true, email: true, password: true });
      return;
    }
    setError(null);
    setCargando(true);
    const email = valores.email.trim();
    try {
      await apiFetchJson("/clientes/registro", {
        method: "POST",
        body: JSON.stringify({
          nombreCompleto: valores.nombreCompleto.trim(),
          telefono: valores.telefono.trim(),
          email,
          password: valores.password,
        }),
      });
    } catch (err) {
      // 409 = email ya registrado; 400 = algún dato no pasó la validación del servidor: ahí el
      // mensaje del backend dice qué corregir. Lo demás es una falla para reintentar más tarde.
      if (err instanceof ApiError && (err.status === 409 || err.status === 400)) {
        setError(`No se pudo completar el registro: ${err.message}`);
      } else {
        setError("No se pudo completar el registro. Intentá de nuevo más tarde.");
      }
      setCargando(false);
      return;
    }
    try {
      // La cuenta ya existe: se inicia la sesión con lo que acaba de escribir.
      await login(email, valores.password);
      setAviso("¡Te registraste con éxito!");
      setPedirDireccion(true);
    } catch {
      navigate("/loginemail");
    } finally {
      setCargando(false);
    }
  };

  const empezarConDireccion = (domicilio: Domicilio) => {
    setDomicilioSeleccionado(domicilio);
    setTipoEntrega("delivery");
    navigate("/menupage");
  };

  const saltearDireccion = () => {
    setTipoEntrega("tienda");
    navigate("/menupage");
  };

  return (
    <div className="flex min-h-screen">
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

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 sm:px-12 py-12">
        <div className="max-w-md w-full space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 leading-snug">Registrate</h2>
            <p className="text-sm text-gray-600 mt-1">Creá tu cuenta para hacer tus pedidos y disfrutar de beneficios</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <CampoFormulario etiqueta="Nombre completo" autoComplete="name" placeholder="Nombre y apellido" {...campo("nombreCompleto")} />
            <CampoFormulario etiqueta="Teléfono" type="tel" autoComplete="tel" placeholder="+54 261 423 4234" {...campo("telefono")} />
            <CampoFormulario etiqueta="Email" type="email" autoComplete="email" placeholder="nombre@correo.com" {...campo("email")} />
            <CampoFormulario
              etiqueta="Contraseña"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
              {...campo("password")}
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
              {cargando ? "Creando cuenta..." : "Registrarme"}
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex-1 h-px bg-gray-200" />O registrate con
            <span className="flex-1 h-px bg-gray-200" />
          </div>
          <BotonGoogle
            texto="signup_with"
            onExito={(u) => {
              setError(null);
              google.trasIngresar(u);
            }}
            onError={(m) => setError(m)}
          />

          <div className="text-sm text-center">
            ¿Ya tenés cuenta?{" "}
            <button type="button" onClick={() => navigate("/loginemail")} className="text-amber-700 font-medium hover:underline">
              Iniciá sesión
            </button>
          </div>
        </div>
      </div>

      {pedirDireccion && (
        <FormularioDireccion
          inicial={null}
          titulo="Agregá una dirección de envío"
          textoGuardar="¡Empezar a comprar!"
          mostrarCancelar={false}
          onClose={saltearDireccion}
          onGuardado={empezarConDireccion}
        />
      )}
      <SnackBar mensaje={aviso} onCerrar={cerrarAviso} />
      {google.elementos}
    </div>
  );
};

export default RegistroFormulario;
