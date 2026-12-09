import { useCallback, useState } from "react";
import HeaderAdmin from "../components/HeaderAdmin";
import SideBar from "../components/SideBar";
import EncabezadoOrdenable from "../components/EncabezadoOrdenable";
import Paginador from "../components/Paginador";
import BotonExportarExcel from "../components/BotonExportarExcel";
import { descargarExcel, fechaExcel, traerTodas, type ColumnaExcel } from "../utils/excel";
import { nombreFormaPago } from "../utils/formaPago";
import DialogoOrden from "../components/DialogoOrden";
import SnackBar from "../components/SnackBar";

// "2026-11-24" -> "24/11/2026"
const formatearFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
};

// Columnas del Excel de Facturas: las de la tabla más forma y estado de pago.
const ESTADO_PAGO: Record<string, string> = {
  PENDIENTE: "Pendiente",
  PAGADO: "Pagado",
  RECHAZADO: "Rechazado",
  REINTEGRADO: "Reintegrado",
};
const COLUMNAS_EXCEL_FACTURAS: ColumnaExcel<Factura>[] = [
  { titulo: "N° Factura", valor: (f) => f.numeroFactura, ancho: 16 },
  { titulo: "Pedido", valor: (f) => f.idPedido, ancho: 10 },
  { titulo: "Cliente", valor: (f) => f.nombreCliente ?? "", ancho: 28 },
  { titulo: "Fecha", valor: (f) => fechaExcel(f.fecha), ancho: 12 },
  { titulo: "Total ($)", valor: (f) => f.total, ancho: 14 },
  { titulo: "Forma de pago", valor: (f) => (f.formaPago ? nombreFormaPago(f.formaPago) : ""), ancho: 18 },
  { titulo: "Estado del pago", valor: (f) => (f.estadoPago ? ESTADO_PAGO[f.estadoPago] ?? f.estadoPago : ""), ancho: 16 },
];
import { useTablaServidor } from "../hooks/useTablaServidor";
import { listarFacturas, type Factura } from "../services/facturaService";

export const Facturas = () => {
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
    error,
    recargar,
  } = useTablaServidor<Factura>(listarFacturas);

  // Todas las filas que coinciden con la búsqueda y el orden actuales, no solo esta página.
  const exportarExcel = async () => {
    const todas = await traerTodas(listarFacturas, { busqueda: busquedaAplicada, ordenarPor, direccion });
    descargarExcel("facturas", COLUMNAS_EXCEL_FACTURAS, todas, "Facturas");
  };

  // Diálogo Factura (historia #14, figura 43): el diálogo de la orden abierto en la pestaña Factura.
  // Se abre con "Ver factura" o con clic en la fila.
  const [pedidoAbierto, setPedidoAbierto] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const facturas = datos?.contenido ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderAdmin />

      <div className="flex flex-1 overflow-auto">
        <SideBar />

        <main className="flex-1 min-w-0 py-10 px-6 lg:px-8 pb-10 bg-gray-100">
          <h1 className="text-2xl font-semibold pb-4">Facturas</h1>

          <input
            type="text"
            placeholder="Buscar por número o cliente..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full max-w-sm mb-4 border rounded-md px-3 py-2 text-sm"
          />

          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

          <div className="overflow-x-auto rounded-lg shadow bg-white">
            <table className="min-w-full text-sm text-center">
              <thead className="bg-gray-200 text-gray-700">
                <tr>
                  <EncabezadoOrdenable campo="numeroComprobante" etiqueta="N° Factura" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                  <EncabezadoOrdenable campo="fechaFacturacion" etiqueta="Fecha" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                  <EncabezadoOrdenable campo="totalVenta" etiqueta="Monto" ordenarPor={ordenarPor} direccion={direccion} onClick={alClickearColumna} />
                  <th className="px-6 py-3">N° Orden</th>
                  <th className="px-6 py-3">Cliente</th>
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
                {!cargando && facturas.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-6 text-gray-500">
                      No hay facturas que coincidan con la búsqueda.
                    </td>
                  </tr>
                )}
                {facturas.map((f) => (
                  <tr
                    key={f.idFactura}
                    className="border-b hover:bg-gray-50 cursor-pointer"
                    onClick={() => setPedidoAbierto(f.idPedido)}
                    title="Ver la factura"
                  >
                    <td className="px-6 py-4 font-medium">{f.numeroFactura}</td>
                    <td className="px-6 py-4">{formatearFecha(f.fecha)}</td>
                    <td className="px-6 py-4">${f.total.toLocaleString("es-AR")}</td>
                    <td className="px-6 py-4">#{f.idPedido}</td>
                    <td className="px-6 py-4">{f.nombreCliente ?? `Cliente #${f.idCliente}`}</td>
                    <td className="px-6 py-4">
                      <button
                        className="cursor-pointer rounded-md px-6 py-2 text-white bg-blue-500 hover:bg-blue-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPedidoAbierto(f.idPedido);
                        }}
                      >
                        Ver factura
                      </button>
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

      {pedidoAbierto !== null && (
        <DialogoOrden
          idPedido={pedidoAbierto}
          modo="caja"
          pestaniaInicial="factura"
          onClose={() => setPedidoAbierto(null)}
          onActualizado={(mensaje) => {
            setAviso(mensaje);
            recargar();
          }}
        />
      )}
      <SnackBar mensaje={aviso} onCerrar={cerrarAviso} />
    </div>
  );
};

export default Facturas;
