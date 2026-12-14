import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { apiFetchJson } from "../api/client";

export async function solicitarRecuperacionContrasena(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

// Función para iniciar sesion con firebase
export async function iniciarSesionConFirebase(email: string, password: string): Promise<string> {
  const credencial = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await credencial.user.getIdToken();

  const data = await apiFetchJson<{ token: string }>("/login/firebase", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });

  return data.token;
}
