import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import DialogoBienvenida from "../components/DialogoBienvenida";
import SnackBar from "../components/SnackBar";
import { rutaInicioSegunRol } from "../utils/rutasPorRol";

// Qué pasa después de un ingreso exitoso (historia #5, criterios 6, 8 y 9), igual en el ingreso
// con email y con Google: un empleado va directo a su panel; un cliente ve la alerta de éxito y
// el diálogo "¡Bienvenido!" para elegir la dirección, y de ahí pasa al catálogo.
export const useTrasIngreso = () => {
  const navigate = useNavigate();
  const [bienvenida, setBienvenida] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const trasIngresar = useCallback(
    (usuario: { rol: string }) => {
      if (usuario.rol !== "CLIENTE") {
        navigate(rutaInicioSegunRol(usuario.rol));
        return;
      }
      setAviso("¡Ingresaste con éxito!");
      setBienvenida(true);
    },
    [navigate]
  );

  const elementos = (
    <>
      {bienvenida && <DialogoBienvenida onTerminar={() => navigate("/menupage")} />}
      <SnackBar mensaje={aviso} onCerrar={cerrarAviso} />
    </>
  );

  return { trasIngresar, elementos };
};
