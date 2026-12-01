import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";

const GOOGLE_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Una sola promesa compartida a nivel de módulo: si el efecto corre dos veces (React StrictMode
// en desarrollo monta/desmonta/remonta cada componente) la segunda llamada no debe creer que el
// script ya cargó solo porque la etiqueta <script> ya existe en el DOM — puede estar todavía en
// camino. Todos esperan a la misma promesa, que se resuelve recién con el load real del script.
let promesaCargaGoogle: Promise<void> | null = null;
const cargarScriptGoogle = (): Promise<void> => {
  if (promesaCargaGoogle) return promesaCargaGoogle;
  promesaCargaGoogle = new Promise((resolve, reject) => {
    if ((window as any).google?.accounts?.id) {
      resolve();
      return;
    }
    const existente = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_SCRIPT_SRC}"]`);
    if (existente) {
      existente.addEventListener("load", () => resolve());
      existente.addEventListener("error", () => reject(new Error("No se pudo cargar Google")));
      return;
    }
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("No se pudo cargar Google"));
    document.head.appendChild(script);
  });
  return promesaCargaGoogle;
};

type UsuarioLogueado = Awaited<ReturnType<ReturnType<typeof useAuth>["loginConGoogle"]>>;

// Botón oficial de Google (Google no permite estilizarlo libremente). Sirve para ingresar y para
// registrarse: si la cuenta no existe, el backend la crea como cliente.
export const BotonGoogle = ({
  texto = "continue_with",
  onExito,
  onError,
}: {
  texto?: "continue_with" | "signup_with" | "signin_with";
  onExito: (usuario: UsuarioLogueado) => void;
  onError: (mensaje: string) => void;
}) => {
  const { loginConGoogle } = useAuth();
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  // Callbacks en refs: Google guarda el callback del initialize y no hay que reinicializar si cambian.
  const onExitoRef = useRef(onExito);
  const onErrorRef = useRef(onError);
  onExitoRef.current = onExito;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setErrorCarga("El ingreso con Google no está configurado.");
      return;
    }
    let cancelado = false;
    cargarScriptGoogle()
      .then(() => {
        if (cancelado || !contenedorRef.current) return;
        const google = (window as any).google;
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (respuesta: { credential: string }) => {
            try {
              onExitoRef.current(await loginConGoogle(respuesta.credential));
            } catch (e) {
              onErrorRef.current(e instanceof ApiError ? e.message : "No se pudo completar el ingreso con Google. Intentá de nuevo más tarde.");
            }
          },
        });
        google.accounts.id.renderButton(contenedorRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          width: 320,
          text: texto,
        });
      })
      .catch(() => {
        if (!cancelado) setErrorCarga("No se pudo cargar el botón de Google.");
      });
    return () => {
      cancelado = true;
    };
  }, [loginConGoogle, texto]);

  return (
    <div>
      <div ref={contenedorRef} className="flex justify-center" />
      {errorCarga && <p className="text-red-600 text-xs text-center">{errorCarga}</p>}
    </div>
  );
};

export default BotonGoogle;
