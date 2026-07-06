import api from "./axios";

export const createPurchase =
async () => {

    try {

        const response =
        await api.post(
            "/payments/create"
        );

        const payment = 
        response.data;

        const checkout = 
        new WidgetCheckout({
            currency:
                payment.currency,

            amountInCents:
                payment.amountInCents,

            reference:
                payment.referenceCode,

            publicKey:
                import.meta.env
                .VITE_WOMPI_PUBLIC_KEY,

            signature: {
                integrity:
                    payment.signature
            }

        });

            

            checkout.open(function(result) {

                console.log(
                    "WOMPI RESULT:",
                    result
                );

                const transaction =
                    result.transaction;

                console.log(
                    "Transaction ID:",
                    transaction.id
                );

            });

            return payment;

        } catch (error) {

            console.error(error);

        }
};

export const getPurchaseHistory =
async () => {

    const response =
    await api.get(
        "/purchases/history"
    );

    return response.data;
};

export const getPurchaseDetail =
async (id) => {

    const response =
    await api.get(
        `/purchases/${id}`
    );

    return response.data;
};

export const downloadInvoice = async (id) => {

    const response = await api.get(
        `/purchases/${id}/invoice`,
        {
            responseType: "blob"
        }
    );

    return response.data;
};