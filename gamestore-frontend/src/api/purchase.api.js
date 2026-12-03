/**
 * Cliente API para compras, pasarela de pagos Wompi y facturas.
 * Coordina la creación de sesiones de pago, consulta de historial/detalle
 * y descarga de facturas en formato binario (PDF/Blob).
 */
import api from "./axios";

/**
 * Inicia el proceso de compra solicitando al backend los parámetros firmados de pago
 * y abriendo el widget de checkout de Wompi para completar la transacción.
 * @returns {Promise<string>} Resuelve con `"SUCCESS"` si la transacción queda aprobada o pendiente; rechaza en caso contrario.
 */
export const createPurchase =
async () => {

    try {

        // 1. Solicita al backend la orden de pago junto con monto, referencia y firma de integridad
        const response =
        await api.post(
            "/payments/create"
        );

        const payment = 
        response.data;

        // 2. Abre el widget global de Wompi y envuelve su callback en una Promesa
        return new Promise((resolve, reject) => {
            const checkout = new WidgetCheckout({
                currency: payment.currency,
                amountInCents: payment.amountInCents,
                reference: payment.referenceCode,
                publicKey: import.meta.env.VITE_WOMPI_PUBLIC_KEY,
                signature: { integrity: payment.signature }
            });

            checkout.open(function(result) {
                console.log("WOMPI RESULT:", result);
                const transaction = result.transaction;

                // 🌟 CONTROL DE ESTADOS DE WOMPI: acepta transacciones aprobadas o en validación pendiente
                if (transaction.status === "APPROVED" || transaction.status === "PENDING") {
                    resolve("SUCCESS"); 
                } else {
                    reject(new Error("El pago no pudo ser procesado o fue cancelado"));
                }
            });
        });

    } catch (error) {
        console.error(error);
        throw error;
    }
};

/**
 * Obtiene el historial completo de compras del usuario autenticado.
 * @returns {Promise<Array>} Listado de compras realizadas por el usuario.
 */
export const getPurchaseHistory =
async () => {

    const response =
    await api.get(
        "/purchases/history"
    );

    return response.data;
};

/**
 * Consulta el detalle de una compra específica (ítems, totales y claves/estado).
 * @param {number|string} id - Identificador de la compra.
 * @returns {Promise<Object>} Información detallada de la compra.
 */
export const getPurchaseDetail =
async (id) => {

    const response =
    await api.get(
        `/purchases/${id}`
    );

    return response.data;
};

/**
 * Descarga la factura en PDF asociada a una compra como un objeto Blob.
 * @param {number|string} id - Identificador de la compra.
 * @returns {Promise<Blob>} Contenido binario de la factura para su descarga en el navegador.
 */
export const downloadInvoice = async (id) => {

    const response = await api.get(
        `/purchases/${id}/invoice`,
        {
            responseType: "blob"
        }
    );

    return response.data;
};