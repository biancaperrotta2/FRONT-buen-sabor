import type { Direccion } from "../services/paginacion";

interface Props {
  campo: string;
  etiqueta: string;
  ordenarPor: string | null;
  direccion: Direccion;
  onClick: (campo: string) => void;
  relleno?: string;
}

export const EncabezadoOrdenable = ({ campo, etiqueta, ordenarPor, direccion, onClick, relleno = "px-6" }: Props) => {
  const activo = ordenarPor === campo;
  return (
    <th
      className={`${relleno} py-3 cursor-pointer select-none hover:bg-gray-300`}
      onClick={() => onClick(campo)}
    >
      {etiqueta}
      {activo && direccion === "asc" && <span className="ml-1">↑</span>}
      {activo && direccion === "desc" && <span className="ml-1">↓</span>}
    </th>
  );
};

export default EncabezadoOrdenable;
