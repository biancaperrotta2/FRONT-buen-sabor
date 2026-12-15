import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet } from '@mercadopago/sdk-react';
import { verificarPagoMercadoPago } from '../services/pedidoService';

// Botón de pago con Mercado Pago
type MercadoPagoCheckoutType = {
    preferenceId: string;
    idPedido: number;
};

const CADA_MS = 5000;
const MAXIMO_MS = 20 * 60 * 1000;

export const MercadoPagoCheckout = ({ preferenceId, idPedido }: MercadoPagoCheckoutType) => {
    const navigate = useNavigate();

    // mercado pago no vuelve solo a localhost, asi que se consulta el pago cada unos segundos
    // y cuando se aprueba (o se rechaza) se pasa a la pantalla del resultado
    useEffect(() => {
        let terminado = false;
        const inicio = Date.now();
        const intervalo = window.setInterval(async () => {
            if (terminado) return;
            if (Date.now() - inicio > MAXIMO_MS) {
                window.clearInterval(intervalo);
                return;
            }
            try {
                const r = await verificarPagoMercadoPago(idPedido);
                if (terminado) return;
                if (r.estadoPago === 'PAGADO') {
                    terminado = true;
                    navigate(`/pago/exito?external_reference=${idPedido}`);
                } else if (r.estadoPago === 'RECHAZADO') {
                    terminado = true;
                    navigate(`/pago/error?external_reference=${idPedido}`);
                }
            } catch {
                // si falla la consulta se vuelve a intentar en la proxima vuelta
            }
        }, CADA_MS);
        return () => {
            terminado = true;
            window.clearInterval(intervalo);
        };
    }, [idPedido, navigate]);

    return (
        <div>
            <Wallet
                initialization={{ preferenceId, redirectMode: 'blank' }}
                onError={(error) => console.error('Error en el checkout de Mercado Pago:', error)}
                locale="es-AR"
            />
            <p className="text-xs text-gray-500 mt-2 text-center">
                Mercado Pago se abre en otra pestaña. Cuando termines de pagar, esta pantalla se actualiza sola.
            </p>
        </div>
    );
};

export default MercadoPagoCheckout;
