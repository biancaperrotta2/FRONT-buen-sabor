import { HiOutlineMail } from "react-icons/hi";
import { SelloBuenSabor } from "../components/Logo";
import type { FC } from "react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { panelDelRol } from "../utils/rutasPorRol";
import BotonGoogle from "../components/BotonGoogle";
import { useTrasIngreso } from "../hooks/useTrasIngreso";

const Login: FC = () => {
  const navigate = useNavigate();
  const { usuario, cargando: cargandoSesion } = useAuth();
  const { trasIngresar, elementos } = useTrasIngreso();
  const [errorGoogle, setErrorGoogle] = useState<string | null>(null);

  // Un empleado con la sesión ya abierta no necesita volver a loguearse.
  const panel = !cargandoSesion ? panelDelRol(usuario?.rol) : null;
  if (panel) return <Navigate to={panel} replace />;

  return (
    <div className="flex min-h-screen">
      {/* Lado izquierdo */}
      <div className="w-1/2 hidden lg:flex items-center justify-center bg-black relative">
        <img src={"assets/img/burgerRegistro.jpg"} alt="Hamburguesa" className="w-full h-full object-cover" />
        {/* Overlay oscuro */}
        <div className="absolute inset-0 bg-black/60 z-10" />

        <div className="absolute text-white text-center px-6 z-20">
          <div className="flex flex-col items-center gap-5">
            <SelloBuenSabor className="h-20 w-20" />
            <h1 className="titulo-cartel text-5xl">
              El Buen Sabor
              <span className="mt-2 block text-3xl text-mostaza">Casero &amp; delicioso</span>
            </h1>
          </div>
        </div>
      </div>

      {/* Lado derecho */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 sm:px-12">
        <div className="max-w-md w-full space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 leading-tight">
              Te damos la <br /> Bienvenida a <br /> El Buen Sabor
            </h1>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">Iniciá sesión</h2>
            <p className="text-sm text-gray-600">y disfrutá la experiencia</p>
          </div>

          <div className="space-y-3">
            {/* Google exige renderizar su propio botón oficial; por eso no comparte el estilo del resto. */}
            <BotonGoogle
              onExito={(u) => {
                setErrorGoogle(null);
                trasIngresar(u);
              }}
              onError={setErrorGoogle}
            />
            {errorGoogle && (
              <p role="alert" className="text-red-600 text-xs text-center">
                {errorGoogle}
              </p>
            )}

            <button
              onClick={() => navigate("/loginemail")}
              className="w-full bg-white border border-gray-300 text-gray-700 py-2 rounded flex items-center justify-center gap-2 text-sm font-medium hover:bg-gray-100 transition"
            >
              <HiOutlineMail className="text-base" />
              Continuar con correo electrónico
            </button>
          </div>

          <div className="text-sm text-center pt-2">
            ¿No tenés cuenta?{" "}
            <button type="button" onClick={() => navigate("/registro")} className="text-amber-700 font-medium hover:underline">
              Registrate
            </button>
          </div>

          <div className="text-sm text-amber-700 font-medium text-center">
            <button
              onClick={() => navigate("/menupage")}
              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              Continuar como invitado
              <span className="text-base">→</span>
            </button>
          </div>
        </div>
      </div>
      {elementos}
    </div>
  );
};

export default Login;
