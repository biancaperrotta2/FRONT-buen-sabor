import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ApiError, apiFetchJson } from "../api/client";
import { auth } from "../firebase/firebaseConfig";

export interface Perfil {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: string;
  esCliente: boolean;
  cuentaGoogle: boolean;
  cuentaFirebase: boolean;
}

// Función para obtener perfil
export function obtenerPerfil(): Promise<Perfil> {
  return apiFetchJson<Perfil>("/perfil");
}

// Función para actualizar datos
export function actualizarDatos(datos: { nombre: string; apellido: string; telefono: string }): Promise<Perfil> {
  return apiFetchJson<Perfil>("/perfil", { method: "PUT", body: JSON.stringify(datos) });
}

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
      throw e;
    }
    try {
      return await enviar(idToken);
    } finally {
      signOut(auth).catch(() => undefined);
    }
  }
}

// Función para cambiar telefono
export function cambiarTelefono(perfil: Perfil, telefono: string, contrasenaActual: string): Promise<Perfil> {
  return conContrasena(perfil, contrasenaActual, (firebaseIdToken) =>
    apiFetchJson<Perfil>("/perfil/telefono", {
      method: "PUT",
      body: JSON.stringify({ telefono, contrasenaActual, firebaseIdToken }),
    })
  );
}

// Función para cambiar email
export function cambiarEmail(perfil: Perfil, nuevoEmail: string, contrasena: string): Promise<Perfil> {
  return conContrasena(perfil, contrasena, (firebaseIdToken) =>
    apiFetchJson<Perfil>("/perfil/email", {
      method: "PUT",
      body: JSON.stringify({ nuevoEmail, contrasena, firebaseIdToken }),
    })
  );
}

// Función para cambiar contrasena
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

// Función para eliminar cuenta
export function eliminarCuenta(perfil: Perfil, contrasenaActual: string): Promise<void> {
  const enviar = (firebaseIdToken: string | null) =>
    apiFetchJson<void>("/perfil/eliminar", {
      method: "POST",
      body: JSON.stringify({ contrasenaActual: perfil.cuentaGoogle ? null : contrasenaActual, firebaseIdToken }),
    });
  return perfil.cuentaGoogle ? enviar(null) : conContrasena(perfil, contrasenaActual, enviar);
}
