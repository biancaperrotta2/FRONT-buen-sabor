import type { NavigateFunction } from "react-router-dom";

// Secciones de la página de inicio a las que llevan el header y el footer.
export type SeccionInicio = "como-funciona" | "nosotros" | "donde-estamos";

// Si ya estamos en el inicio, baja hasta la sección; si no, navega a "/#seccion" y la
// LandingPage hace el scroll cuando termina de montarse (sin depender de un setTimeout).
export const irASeccion = (navigate: NavigateFunction, pathname: string, id: SeccionInicio) => {
  if (pathname === "/") {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  } else {
    navigate(`/#${id}`);
  }
};

// Datos de contacto de ejemplo para la demo (el local real no los tiene cargados en el sistema).
export const CONTACTO = {
  telefono: "+54 261 555-0123",
  telefonoHref: "tel:+542615550123",
  email: "contacto@elbuensabor.com.ar",
  redes: [
    { nombre: "Facebook", icono: "/assets/icon/iconoFacebook.svg", url: "https://www.facebook.com/elbuensabor.mza" },
    { nombre: "X", icono: "/assets/icon/iconoX.svg", url: "https://x.com/elbuensabor_mza" },
    { nombre: "Instagram", icono: "/assets/icon/iconoInstagram.svg", url: "https://www.instagram.com/elbuensabor.mza" },
  ],
};
