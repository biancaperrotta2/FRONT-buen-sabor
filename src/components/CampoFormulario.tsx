import { useId, useState, type InputHTMLAttributes } from "react";
import { HiOutlineEye, HiOutlineEyeOff } from "react-icons/hi";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  etiqueta: string;
  valor: string;
  onCambio: (valor: string) => void;
  // Mensaje de error ya decidido por quien lo usa (se muestra recién cuando el campo se tocó).
  error: string | null;
  tocado: boolean;
  onTocar: () => void;
  obligatorio?: boolean;
}

// Campo de texto de registro/ingreso: etiqueta arriba, alerta debajo cuando es inválido
// (historias #4 y #5, criterios "Validación de campos" y "Campos obligatorios"). Con
// type="password" agrega el ícono del ojo para mostrar u ocultar lo escrito.
export const CampoFormulario = ({
  etiqueta,
  valor,
  onCambio,
  error,
  tocado,
  onTocar,
  obligatorio = true,
  type = "text",
  ...resto
}: Props) => {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const esContrasena = type === "password";
  const mostrarError = tocado && !!error;

  return (
    <div>
      <label htmlFor={id} className={`text-xs ${mostrarError ? "text-red-600" : "text-gray-500"}`}>
        {etiqueta}
        {obligatorio && " *"}
      </label>
      <div className="relative">
        <input
          id={id}
          type={esContrasena && visible ? "text" : type}
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
          onBlur={onTocar}
          aria-invalid={mostrarError}
          aria-describedby={mostrarError ? `${id}-error` : undefined}
          className={`w-full border-b py-2 focus:outline-none text-sm bg-transparent ${esContrasena ? "pr-9" : ""} ${
            mostrarError ? "border-red-500 focus:border-red-600" : "border-gray-300 focus:border-gray-500"
          }`}
          {...resto}
        />
        {esContrasena && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 p-1"
          >
            {visible ? <HiOutlineEyeOff className="text-lg" /> : <HiOutlineEye className="text-lg" />}
          </button>
        )}
      </div>
      {mostrarError && (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-600 mt-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default CampoFormulario;
