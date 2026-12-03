/**
 * Controlador de compras y facturación.
 * Expone los endpoints para registrar compras, consultar historial y detalle de órdenes
 * del usuario autenticado y descargar la factura en formato PDF.
 */
const purchaseService =
require("../services/purchase.service");

/**
 * Registra una compra invocando el servicio de compras.
 */
const createPurchase =
async (req, res) => {

    try {

        const result =
        await purchaseService.createPurchase(
            payment.user.id
        );

        res.status(201).json(result);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }
};

/**
 * Devuelve el historial de compras realizadas por el usuario autenticado (`req.user.id`).
 */
const getPurchaseHistory =
async (req, res) => {

    try {

        const purchases =
        await purchaseService
            .getPurchaseHistory(
                req.user.id
            );

        res.status(200).json(
            purchases
        );

    } catch (error) {

        res.status(500).json({
            message:
            error.message
        });

    }
};

/**
 * Obtiene el detalle (ítems y claves digitales) de una compra específica perteneciente al usuario autenticado.
 */
const getPurchaseDetail =
async (req, res) => {

    try {

        const detail =
        await purchaseService
            .getPurchaseDetail(
                req.params.id,
                req.user.id
            );

        res.status(200).json(
            detail
        );

    } catch (error) {

        res.status(500).json({
            message:
            error.message
        });

    }
};

/**
 * Genera el archivo PDF de la factura para la orden `req.params.id` y lo envía como descarga HTTP.
 */
const invoice = async(req,res)=>{

    console.log("Purchase ID:", req.params.id);
    console.log("User:", req.user);

    try {

        const file =
        await purchaseService.generateInvoice(
            req.params.id,
            req.user.id
        );


        res.download(file);


    } catch(error){

        console.log(error)

        res.status(400)
        .json({
            message:error.message
        });
    }
};

module.exports = {
    createPurchase,
    getPurchaseHistory,
    getPurchaseDetail,
    invoice
};