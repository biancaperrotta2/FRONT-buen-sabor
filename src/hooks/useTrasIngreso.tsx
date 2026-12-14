import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import DialogoBienvenida from "../components/DialogoBienvenida";
import SnackBar from "../components/SnackBar";
import { rutaInicioSegunRol } from "../utils/rutasPorRol";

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
