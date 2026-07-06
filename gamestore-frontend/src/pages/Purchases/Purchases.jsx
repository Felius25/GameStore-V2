import {
    useEffect,
    useState
} from "react";

import {
    Link
} from "react-router-dom";

import {
    getPurchaseHistory
} from "../../api/purchase.api";

import { formatCurrency } from "../../utils/formatCurrency";

import "./Purchases.css";

const Purchases = () => {

    const [purchases, setPurchases] =
    useState([]);

    useEffect(() => {

        const loadPurchases =
        async () => {

            try {

                const data =
                await getPurchaseHistory();

                setPurchases(data);

            } catch (error) {

                console.error(error);
            }
        };

        loadPurchases();

    }, []);

    return (
        <div className="purchases-page-container">
            <h1 className="purchases-title">Mis Compras</h1>

            {purchases.length === 0 ? (
                <div className="no-purchases glass-panel">
                    <p>No tienes compras registradas en tu historial.</p>
                    <Link to="/games" className="cta-link">Explorar catálogo de juegos</Link>
                </div>
            ) : (
                <div className="purchases-grid">
                    {purchases.map(purchase => (
                        <div key={purchase.id} className="purchase-card glass-panel">
                            <div className="purchase-card-header">
                                <h3>Compra #{purchase.id}</h3>
                                <span className="purchase-date">
                                    {new Date(purchase.purchase_date).toLocaleDateString()}
                                </span>
                            </div>
                            
                            <div className="purchase-card-body">
                                <div className="purchase-info-row">
                                    <span className="info-label">Total Pagado:</span>
                                    <span className="info-value total-price">{formatCurrency(purchase.total)}</span>
                                </div>
                            </div>

                            <div className="purchase-card-footer">
                                <Link
                                    to={`/purchases/${purchase.id}`}
                                    className="details-link"
                                >
                                    Ver Detalle
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Purchases;