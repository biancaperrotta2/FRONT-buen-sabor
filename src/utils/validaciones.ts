// Validaciones de los formularios de registro e ingreso (historias #4 y #5). Mismas reglas que el
// backend (RegistroClienteRequest), así el botón se deshabilita antes de mandar algo inválido.
// Cada función devuelve el mensaje a mostrar debajo del campo, o null si está bien.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TELEFONO = /^\+?[0-9 ()-]{7,20}$/;

export const validarNombreCompleto = (v: string): string | null => {
  const t = v.trim();
  if (!t) return "Completá tu nombre completo";
  if (t.length > 120) return "Máximo 120 caracteres";
  if (t.split(/\s+/).length < 2) return "Ingresá tu nombre y tu apellido";
  return null;
};

export const validarTelefono = (v: string): string | null => {
  const t = v.trim();
  if (!t) return "Completá tu teléfono";
  if (!TELEFONO.test(t)) return "Solo números, espacios, guiones y un + al inicio (7 a 20 caracteres)";
  return null;
};

export const validarEmail = (v: string): string | null => {
  const t = v.trim();
  if (!t) return "Completá tu email";
  if (t.length > 120) return "Máximo 120 caracteres";
  if (!EMAIL.test(t)) return "El email no es válido (ejemplo: nombre@correo.com)";
  return null;
};

// En el registro se exige el largo; al ingresar alcanza con que no esté vacía (las contraseñas
// viejas pueden no cumplir la regla nueva).
export const validarContrasenaNueva = (v: string): string | null => {
  if (!v) return "Completá tu contraseña";
  if (v.length < 6) return "Mínimo 6 caracteres";
  if (v.length > 64) return "Máximo 64 caracteres";
  return null;
};

export const validarContrasenaIngreso = (v: string): string | null => (v ? null : "Completá tu contraseña");
