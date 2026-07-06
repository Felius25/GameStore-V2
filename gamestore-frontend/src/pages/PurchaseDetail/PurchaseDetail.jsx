import {
    useEffect,
    useState
} from "react";

import {
    useParams
} from "react-router-dom";

import {
    getPurchaseDetail,
    downloadInvoice
} from "../../api/purchase.api";

import { formatCurrency } from "../../utils/formatCurrency";

import "./PurchaseDetail.css";

const PurchaseDetail = () => {

    const { id } =
    useParams();

    const [items, setItems] =
    useState([]);

    const handleDownloadInvoice = async () => {

    try {

        const pdf =
        await downloadInvoice(id);


        const url =
        window.URL.createObjectURL(
            new Blob([pdf])
        );


        const link =
        document.createElement("a");


        link.href = url;

        link.download =
        `factura-${id}.pdf`;


        document.body.appendChild(link);

        link.click();

        link.remove();


    } catch(error) {

        console.log(
        error.response.data
    );
    }
};

    useEffect(() => {

        const loadDetail =
        async () => {

            try {

                const data =
                await getPurchaseDetail(id);

                setItems(data);

            } catch (error) {

                console.error(error);
            }
        };

        loadDetail();

    }, [id]);

    return (
        <div className="invoice-container glass-panel">
            <div className="invoice-header">
                <h1 className="invoice-title">Detalle de Factura</h1>
                <span className="invoice-id">Orden #{id}</span>
            </div>

            <div className="invoice-body">
                <table className="invoice-table">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th className="text-center">Cantidad</th>
                            <th className="text-right">Precio Unitario</th>
                            <th className="text-right">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id}>
                                <td className="product-title">{item.title}</td>
                                <td className="text-center quantity-value">{item.quantity}</td>
                                <td className="text-right unit-price">{formatCurrency(item.unit_price)}</td>
                                <td className="text-right subtotal-val">{formatCurrency(item.subtotal)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="invoice-footer">
                <div className="invoice-summary">
                    <div className="summary-row">
                        <span>Total de Compra:</span>
                        <span className="grand-total">
                            ${items.reduce((sum, item) => sum + Number(item.subtotal), 0)}
                        </span>
                    </div>
                </div>
            </div>
            
            <div className="invoice-actions">
                <button className="secondary-btn" onClick={handleDownloadInvoice}>
                    📄 Descargar factura PDF
                </button>

                <button className="secondary-btn back-btn" onClick={() => window.history.back()}>
                    Volver a Compras
                </button>
            </div>
        </div>
    );
};

export default PurchaseDetail;