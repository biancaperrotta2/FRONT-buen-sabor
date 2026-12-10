import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ApiError, apiFetchJson } from "../api/client";
import { auth } from "../firebase/firebaseConfig";

// GET /perfil: datos del usuario logueado (cliente o empleado).
export interface Perfil {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: string;
  esCliente: boolean;
  // Entra con Google: el email y la contraseña los maneja Google, no se editan acá.
  cuentaGoogle: boolean;
  // Tiene cuenta espejo en Firebase (para "¿Olvidaste tu contraseña?").
  cuentaFirebase: boolean;
}

export function obtenerPerfil(): Promise<Perfil> {
  return apiFetchJson<Perfil>("/perfil");
}

export function actualizarDatos(datos: { nombre: string; apellido: string; telefono: string }): Promise<Perfil> {
  return apiFetchJson<Perfil>("/perfil", { method: "PUT", body: JSON.stringify(datos) });
}

// Los cambios que piden la contraseña actual. Si la de nuestra base no coincide (422) y la cuenta
// tiene espejo en Firebase, puede ser alguien que la cambió con "¿Olvidaste tu contraseña?": esa
// contraseña vive en Firebase. Se prueba iniciar sesión ahí con lo que escribió y se reintenta
// mandando el idToken como prueba. Sin cuenta en Firebase no se le manda nada.
async function conContrasena<T>(
  perfil: Perfil,
  contrasena: string,
  enviar: (firebaseIdToken: string | null) => Promise<T>
): Promise<T> {
  const email = perfil.email;
  try {
    return await enviar(null);
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 422 || !perfil.cuentaFirebase) throw e;
    let idToken: string;
    try {
      const credencial = await signInWithEmailAndPassword(auth, email, contrasena);
      idToken = await credencial.user.getIdToken();
    } catch {
      throw e; // tampoco es la de Firebase: "La contraseña actual es incorrecta"
    }
    try {
      return await enviar(idToken);
    } finally {
      // Solo se usó para conseguir la prueba; la sesión de la app es nuestro JWT.
      signOut(auth).catch(() => undefined);
    }
  }
}

export function cambiarTelefono(perfil: Perfil, telefono: string, contrasenaActual: string): Promise<Perfil> {
  return conContrasena(perfil, contrasenaActual, (firebaseIdToken) =>
    apiFetchJson<Perfil>("/perfil/telefono", {
      method: "PUT",
      body: JSON.stringify({ telefono, contrasenaActual, firebaseIdToken }),
    })
  );
}

export function cambiarEmail(perfil: Perfil, nuevoEmail: string, contrasena: string): Promise<Perfil> {
  return conContrasena(perfil, contrasena, (firebaseIdToken) =>
    apiFetchJson<Perfil>("/perfil/email", {
      method: "PUT",
      body: JSON.stringify({ nuevoEmail, contrasena, firebaseIdToken }),
    })
  );
}

export function cambiarContrasena(
  perfil: Perfil,
  contrasenaActual: string,
  nuevaContrasena: string,
  confirmacion: string
): Promise<void> {
  return conContrasena(perfil, contrasenaActual, (firebaseIdToken) =>
    apiFetchJson<void>("/perfil/contrasena", {
      method: "PUT",
      body: JSON.stringify({ contrasenaActual, nuevaContrasena, confirmacion, firebaseIdToken }),
    })
  );
}

// "Eliminar cuenta": baja lógica de la propia cuenta (no del administrador). Las cuentas de
// Google confirman sin contraseña.
export function eliminarCuenta(perfil: Perfil, contrasenaActual: string): Promise<void> {
  const enviar = (firebaseIdToken: string | null) =>
    apiFetchJson<void>("/perfil/eliminar", {
      method: "POST",
      body: JSON.stringify({ contrasenaActual: perfil.cuentaGoogle ? null : contrasenaActual, firebaseIdToken }),
    });
  return perfil.cuentaGoogle ? enviar(null) : conContrasena(perfil, contrasenaActual, enviar);
}
