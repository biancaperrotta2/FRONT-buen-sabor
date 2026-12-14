import { useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError, apiFetchJson } from "../api/client";

interface Props {
  children: ReactNode;
  roles?: string[];
}

type Verificacion = "verificando" | "permitido" | "denegado" | "sinConexion";

export const ProtectedRoute = ({ children, roles }: Props) => {
  const { usuario, cargando, logout, destinoTrasLogout } = useAuth();
  const [verificacion, setVerificacion] = useState<Verificacion>("verificando");
  const logoutRef = useRef(logout);
  logoutRef.current = logout;

  const rolesClave = roles?.join(",") ?? "";
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!rolesClave || !usuario) return;
    let cancelado = false;
    setVerificacion("verificando");
    apiFetchJson<{ rol: string }>("/sesion")
      .then((sesion) => {
        if (!cancelado) setVerificacion(rolesClave.split(",").includes(sesion.rol) ? "permitido" : "denegado");
      })
      .catch((e) => {
        if (cancelado) return;
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
          logoutRef.current();
          setVerificacion("denegado");
        } else {
          setVerificacion("sinConexion");
        }
      });
    return () => {
      cancelado = true;
    };
  }, [rolesClave, usuario, intento]);

  if (cargando) return null;
  if (!usuario) return <Navigate to={destinoTrasLogout ?? "/login"} replace />;
  if (!rolesClave) return <>{children}</>;
  if (verificacion === "verificando") return null;
  if (verificacion === "denegado") return <Navigate to="/" replace />;
  if (verificacion === "sinConexion") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center bg-gray-50">
        <p role="alert" className="text-gray-700">
          No pudimos conectarnos con el servidor. Revisá tu conexión e intentá de nuevo en unos segundos.
        </p>
        <button
          onClick={() => setIntento((n) => n + 1)}
          className="bg-mostaza hover:bg-amber-300 text-carbon font-medium px-5 py-2 rounded-md"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
