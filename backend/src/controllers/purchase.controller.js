const purchaseService =
require("../services/purchase.service");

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