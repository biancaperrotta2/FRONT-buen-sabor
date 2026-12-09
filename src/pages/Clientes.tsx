import { useState } from "react";
import HeaderAdmin from "../components/HeaderAdmin";
import SideBar from "../components/SideBar";
import { Modal } from "../components/Modal";
import EncabezadoOrdenable from "../components/EncabezadoOrdenable";
import Paginador from "../components/Paginador";
import BotonExportarExcel from "../components/BotonExportarExcel";
import { descargarExcel, traerTodas, type ColumnaExcel } from "../utils/excel";
import { mensajeDeError } from "../api/client";
import { useTablaServidor } from "../hooks/useTablaServidor";
import {
  desactivarCliente,
  reactivarCliente,
  listarClientes,
  type Cliente,
} from "../services/clienteService";
import DialogoCliente from "../components/DialogoCliente";

// Columnas del Excel de Clientes: las de la tabla más lo que gastó (pedidos entregados).
const entregados = (c: Cliente) => c.pedidos.filter((p) => p.estadoPedido === "ENTREGADO");
const COLUMNAS_EXCEL_CLIENTES: ColumnaExcel<Cliente>[] = [
  { titulo: "Nombre", valor: (c) => c.nombre, ancho: 18 },
  { titulo: "Apellido", valor: (c) => c.apellido, ancho: 18 },
  { titulo: "Email", valor: (c) => c.email, ancho: 32 },
  { titulo: "Teléfono", valor: (c) => c.telefono, ancho: 18 },
  { titulo: "Pedidos", valor: (c) => c.pedidos.length, ancho: 10 },
  { titulo: "Pedidos entregados", valor: (c) => entregados(c).length, ancho: 18 },
  { titulo: "Total gastado ($)", valor: (c) => entregados(c).reduce((suma, p) => suma + (p.total ?? 0), 0), ancho: 18 },
  { titulo: "Estado", valor: (c) => (c.activo ? "Activo" : "Inactivo"), ancho: 10 },
];

export const Clientes = () => {
  const {
    busqueda,
    busquedaAplicada,
    setBusqueda,
    pagina,
    setPagina,
    ordenarPor,
    direccion,
    alClickearColumna,
    datos,
    cargando,
    error: errorCarga,
    recargar,
  } = useTablaServidor<Cliente>(listarClientes);

  // Todas las filas que coinciden con la búsqueda y el orden actuales, no solo esta página.
  const exportarExcel = async () => {
    const todos = await traerTodas(listarClientes, { busqueda: busquedaAplicada, ordenarPor, direccion });
    descargarExcel("clientes", COLUMNAS_EXCEL_CLIENTES, todos, "Clientes");
  };

  const [error, setError] = useState<string | null>(null);
  // Diálogo Cliente (historia #12): se abre con "Ver detalle" o con clic en la fila.
  const [clienteAbierto, setClienteAbierto] = useState<Cliente | null>(null);
  const [clienteADesactivar, setClienteADesactivar] = useState<Cliente | null>(null);

  const [clienteAReactivar, setClienteAReactivar] = useState<Cliente | null>(null);

  const confirmarDesactivar = async () => {
    if (!clienteADesactivar) return;
    setError(null);
    try {
      await desactivarCliente(clienteADesactivar.id);
      recargar();
    } catch (e) {
      setError(`No se pudo desactivar al cliente: ${mensajeDeError(e)}`);
    } finally {
      setClienteADesactivar(null);
    }
  };

  const confirmarReactivar = async () => {
    if (!clienteAReactivar) return;
    setError(null);
    try {
      await reactivarCliente(clienteAReactivar.id);
      recargar();
    } catch (e) {
      setError(`No se pudo reactivar al cliente: ${mensajeDeError(e)}`);
    } finally {
      setClienteAReactivar(null);
    }
  };

  const clientes = datos?.contenido ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderAdmin />

      <div className="flex flex-1 overflow-auto">
        <SideBar />

        <main className="flex-1 min-w-0 py-10 px-6 lg:px-8 pb-10 bg-gray-100">
          <h1 className="text-2xl font-semibold pb-4">Clientes</h1>

          <input
            type="text"
            placeholder="Buscar por nombre, apellido o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full max-w-sm mb-4 border rounded-md px-3 py-2 text-sm"
          />

          {(error || errorCarga) && (
            <p className="text-red-600 text-sm mb-4">{error ?? errorCarga}</p>
          )}

          <div className="overflow-x-auto rounded-lg shadow bg-white">
            <table className="min-w-full text-sm text-center">
              <thead className="bg-gray-200 text-gray-700">
                <tr>
                  <EncabezadoOrdenable campo="nombre" etiqueta="Nombre" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                  <EncabezadoOrdenable campo="email" etiqueta="Email" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                  <th className="px-6 py-3">Teléfono</th>
                  <th className="px-6 py-3">Pedidos</th>
                  <EncabezadoOrdenable campo="activo" etiqueta="Estado" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                  <th className="px-6 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="text-gray-800">
                {cargando && (
                  <tr>
                    <td colSpan={6} className="px-6 py-6 text-gray-500">
                      Cargando...
                    </td>
                  </tr>
                )}
                {!cargando && clientes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-6 text-gray-500">
                      No hay clientes que coincidan con la búsqueda.
                    </td>
                  </tr>
                )}
                {clientes.map((cliente) => (
                  <tr
                    key={cliente.id}
                    className="border-b hover:bg-gray-50 cursor-pointer"
                    onClick={() => setClienteAbierto(cliente)}
                    title="Ver el detalle del cliente"
                  >
                      <td className="px-6 py-4 font-medium">
                        {cliente.nombre} {cliente.apellido}
                      </td>
                      <td className="px-6 py-4">{cliente.email}</td>
                      <td className="px-6 py-4">{cliente.telefono}</td>
                      <td className="px-6 py-4">{cliente.pedidos.length}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            cliente.activo
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {cliente.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2 whitespace-nowrap">
                          <button
                            className="cursor-pointer rounded-md px-4 py-2 text-white bg-blue-500 hover:bg-blue-300"
                            onClick={(e) => {
                              e.stopPropagation();
                              setClienteAbierto(cliente);
                            }}
                          >
                            Ver
                          </button>
                          {cliente.activo ? (
                            <button
                              className="cursor-pointer rounded-md px-4 py-2 text-white bg-red-500 hover:bg-red-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                setClienteADesactivar(cliente);
                              }}
                            >
                              Desactivar
                            </button>
                          ) : (
                            <button
                              className="cursor-pointer rounded-md px-4 py-2 text-white bg-green-600 hover:bg-green-500"
                              onClick={(e) => {
                                e.stopPropagation();
                                setClienteAReactivar(cliente);
                              }}
                            >
                              Reactivar
                            </button>
                          )}
                        </div>
                      </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {datos && (
              <Paginador
                pagina={pagina}
                totalPaginas={datos.totalPaginas}
                totalElementos={datos.totalElementos}
                tamanio={datos.tamanio}
                onCambiarPagina={setPagina}
              />
            )}
            {/* "Exportar a Excel" en la esquina inferior izquierda de la tabla (enunciado). */}
            <div className="px-6 py-3 border-t">
              <BotonExportarExcel exportar={exportarExcel} deshabilitado={!datos || datos.totalElementos === 0} />
            </div>
          </div>
        </main>
      </div>

      {clienteAbierto && <DialogoCliente cliente={clienteAbierto} onClose={() => setClienteAbierto(null)} />}

      <Modal
        isOpen={clienteADesactivar !== null}
        onClose={() => setClienteADesactivar(null)}
        titulo="Confirmar desactivación"
      >
        <div className="text-center">
          <p className="mb-4">
            ¿Desactivar a{" "}
            <strong>
              {clienteADesactivar?.nombre} {clienteADesactivar?.apellido}
            </strong>
            ? Va a dejar de poder iniciar sesión.
          </p>
          <div className="flex justify-center gap-4">
            <button
              className="cursor-pointer bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded"
              onClick={() => setClienteADesactivar(null)}
            >
              Cancelar
            </button>
            <button
              className="cursor-pointer bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
              onClick={confirmarDesactivar}
            >
              Desactivar
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={clienteAReactivar !== null}
        onClose={() => setClienteAReactivar(null)}
        titulo="Confirmar reactivación"
      >
        <div className="text-center">
          <p className="mb-4">
            ¿Reactivar a{" "}
            <strong>
              {clienteAReactivar?.nombre} {clienteAReactivar?.apellido}
            </strong>
            ? Va a poder volver a iniciar sesión.
          </p>
          <div className="flex justify-center gap-4">
            <button
              className="cursor-pointer bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded"
              onClick={() => setClienteAReactivar(null)}
            >
              Cancelar
            </button>
            <button
              className="cursor-pointer bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
              onClick={confirmarReactivar}
            >
              Reactivar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Clientes;
