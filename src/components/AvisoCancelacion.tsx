import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { marcarAvisoCancelacionVisto, misPedidos, type PedidoResumen } from "../services/pedidoService";
import { Modal } from "./Modal";

const CADA_MS = 30000;

// Enunciado (sección 2): si el cajero rechaza la orden, "el sistema envía un mensaje al cliente
// indicando que su orden ha sido cancelada". Mientras el cliente usa la app se consultan sus
// pedidos cada 30 s (y al cambiar de página); un pedido cancelado que todavía no vio aparece en
// este aviso hasta que lo cierra.
const AvisoCancelacion = () => {
  const { usuario } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [pendientes, setPendientes] = useState<PedidoResumen[]>([]);
  const [cerrando, setCerrando] = useState(false);
  const esCliente = usuario?.rol === "CLIENTE";

  const consultar = useCallback(() => {
    misPedidos()
      .then((pedidos) => setPendientes(pedidos.filter((p) => p.avisoCancelacionPendiente)))
      .catch(() => {
        /* sin conexión: se vuelve a intentar en la próxima consulta */
      });
  }, []);

  useEffect(() => {
    if (!esCliente) {
      setPendientes([]);
      return;
    }
    consultar();
    const id = setInterval(consultar, CADA_MS);
    return () => clearInterval(id);
  }, [esCliente, consultar, location.pathname]);

  const pedido = pendientes[0];
  if (!esCliente || !pedido) return null;

  const cerrar = async (irAMisOrdenes: boolean) => {
    setCerrando(true);
    try {
      await marcarAvisoCancelacionVisto(pedido.id);
    } catch {
      /* si falla, el aviso vuelve a aparecer en la próxima consulta */
    } finally {
      setCerrando(false);
      setPendientes((prev) => prev.filter((p) => p.id !== pedido.id));
      if (irAMisOrdenes) navigate("/mis-pedidos");
    }
  };

  return (
    <Modal isOpen onClose={() => cerrar(false)} titulo={`Tu orden #${pedido.id} fue cancelada`}>
      <div className="space-y-4 text-sm" role="alert">
        <p className="text-gray-700">El local canceló tu orden y no se va a preparar.</p>
        {pedido.motivoCancelacion && (
          <p className="text-gray-800">
            <span className="font-semibold">Motivo:</span> {pedido.motivoCancelacion}
          </p>
        )}
        {pedido.estadoPago === "REINTEGRADO" && <p className="text-gray-700">Te devolvimos el pago.</p>}
        {pedido.reintegroPendiente && (
          <p className="text-gray-700">El local te va a devolver el pago desde {pedido.formaPago === "CRIPTO" ? "la pasarela cripto" : "Mercado Pago"}.</p>
        )}
        <div className="flex flex-wrap gap-2 justify-end">
          <button
            type="button"
            onClick={() => cerrar(true)}
            disabled={cerrando}
            className="rounded-md px-4 py-2 border border-amber-700 text-amber-700 hover:bg-amber-50 font-semibold disabled:opacity-60"
          >
            Ver mis órdenes
          </button>
          <button
            type="button"
            onClick={() => cerrar(false)}
            disabled={cerrando}
            className="rounded-md px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-semibold disabled:opacity-60"
          >
            Entendido
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AvisoCancelacion;
