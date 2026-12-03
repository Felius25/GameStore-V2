/**
 * Página de historial de compras (`Purchases`).
 * Lista todas las órdenes realizadas por el usuario autenticado junto con
 * estadísticas agregadas, previsualización de portadas, acceso al detalle
 * y descarga directa de facturas en PDF.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPurchaseHistory, downloadInvoice } from "../../api/purchase.api";
import { formatCurrency } from "../../utils/formatCurrency";
import { 
    FaReceipt, 
    FaGamepad, 
    FaCalendarAlt, 
    FaCheckCircle, 
    FaFilePdf, 
    FaEye, 
    FaShoppingBag,
    FaBoxOpen
} from "react-icons/fa";
import "./Purchases.css";

/**
 * Componente principal que carga y muestra el historial de transacciones del usuario.
 */
const Purchases = () => {
    const [purchases, setPurchases] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState(null);

    // Obtiene el historial de compras del usuario al montar la vista
    useEffect(() => {
        const loadPurchases = async () => {
            try {
                const data = await getPurchaseHistory();
                setPurchases(data || []);
            } catch (error) {
                console.error("Error al cargar historial de compras:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadPurchases();
    }, []);

    /**
     * Descarga la factura PDF de una compra específica usando un objeto Blob temporal.
     * Detiene la propagación del evento para no interferir con la tarjeta contenedora.
     * @param {React.MouseEvent} e - Evento de clic del botón.
     * @param {number|string} purchaseId - Identificador de la compra.
     */
    const handleDownloadInvoice = async (e, purchaseId) => {
        e.preventDefault();
        e.stopPropagation();
        setDownloadingId(purchaseId);
        try {
            const pdfBlob = await downloadInvoice(purchaseId);
            const url = window.URL.createObjectURL(new Blob([pdfBlob], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.download = `factura-gamestore-${purchaseId}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            // Libera la referencia del Blob después de disparar la descarga
            setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        } catch (error) {
            console.error("Error al descargar la factura:", error);
        } finally {
            setDownloadingId(null);
        }
    };

    // Cálculos para el resumen estadístico
    const totalSpent = purchases.reduce((sum, p) => sum + Number(p.total || 0), 0);
    const totalLicenses = purchases.reduce((sum, p) => sum + Number(p.total_items || p.items_count || 1), 0);

    // Estado de carga inicial
    if (isLoading) {
        return (
            <div className="purchases-page-container">
                <div className="purchases-loading-state">
                    <div className="purchases-spinner"></div>
                    <p>Cargando tu historial de compras...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="purchases-page-container">
            {/* Cabecera de la página */}
            <div className="purchases-header-section">
                <div className="purchases-title-group">
                    <div className="title-with-icon">
                        <FaReceipt className="purchases-header-icon" />
                        <h1 className="purchases-title">Mis Compras</h1>
                    </div>
                    <p className="purchases-subtitle">
                        Consulta tu historial de transacciones, descarga tus facturas y accede a los detalles de tus licencias digitales.
                    </p>
                </div>

                {purchases.length > 0 && (
                    <Link to="/games" className="header-new-order-btn">
                        <FaGamepad /> Explorar más juegos
                    </Link>
                )}
            </div>

            {/* Tarjetas estadísticas / Resumen rápido */}
            {purchases.length > 0 && (
                <div className="purchases-stats-grid">
                    <div className="stat-card glass-panel">
                        <div className="stat-icon-wrapper purple">
                            <FaShoppingBag />
                        </div>
                        <div className="stat-content">
                            <span className="stat-label">Órdenes Realizadas</span>
                            <span className="stat-value">{purchases.length}</span>
                        </div>
                    </div>

                    <div className="stat-card glass-panel">
                        <div className="stat-icon-wrapper cyan">
                            <FaGamepad />
                        </div>
                        <div className="stat-content">
                            <span className="stat-label">Licencias Activas</span>
                            <span className="stat-value">{totalLicenses}</span>
                        </div>
                    </div>

                    <div className="stat-card glass-panel">
                        <div className="stat-icon-wrapper green">
                            <FaReceipt />
                        </div>
                        <div className="stat-content">
                            <span className="stat-label">Total Invertido</span>
                            <span className="stat-value highlight">{formatCurrency(totalSpent)}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Listado de compras o Estado Vacío */}
            {purchases.length === 0 ? (
                <div className="no-purchases glass-panel">
                    <div className="no-purchases-icon-box">
                        <FaBoxOpen className="empty-box-icon" />
                    </div>
                    <h2>Sin compras registradas</h2>
                    <p className="empty-text">
                        Aún no tienes pedidos en tu historial. Todas las compras y licencias digitales que adquieras aparecerán aquí con sus facturas electrónicas.
                    </p>
                    <Link to="/games" className="cta-link">
                        <FaGamepad /> Ir al Catálogo de Juegos
                    </Link>
                </div>
            ) : (
                <div className="purchases-grid">
                    {purchases.map(purchase => {
                        const formattedDate = new Date(purchase.purchase_date).toLocaleDateString("es-CO", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                        });

                        // El backend concatena las URLs de portada con el separador ",,,"
                        const covers = purchase.covers_preview 
                            ? purchase.covers_preview.split(",,,").filter(Boolean)
                            : [];

                        const isDownloading = downloadingId === purchase.id;

                        return (
                            <div key={purchase.id} className="purchase-card glass-panel">
                                {/* Cabecera de la tarjeta */}
                                <div className="purchase-card-header">
                                    <div className="order-id-block">
                                        <span className="order-tag">ORDEN</span>
                                        <h3 className="order-number">#{String(purchase.id).padStart(5, "0")}</h3>
                                    </div>
                                    <div className="order-status-pill approved">
                                        <FaCheckCircle className="status-icon" />
                                        <span>Completada</span>
                                    </div>
                                </div>

                                {/* Previsualización de portadas de juegos */}
                                <div className="purchase-card-preview">
                                    {covers.length > 0 ? (
                                        <div className="covers-row">
                                            {covers.slice(0, 3).map((coverUrl, idx) => (
                                                <div 
                                                    key={idx} 
                                                    className="purchase-cover-thumb"
                                                    style={{ zIndex: 3 - idx }}
                                                >
                                                    <img 
                                                        src={coverUrl} 
                                                        alt="Portada de juego" 
                                                        loading="lazy"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                            {covers.length > 3 && (
                                                <div className="more-covers-badge">
                                                    +{covers.length - 3}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="placeholder-cover-thumb">
                                            <FaGamepad className="placeholder-thumb-icon" />
                                        </div>
                                    )}

                                    <div className="purchase-meta-info">
                                        <p className="games-title-summary" title={purchase.games_summary || "Juegos Digitales"}>
                                            {purchase.games_summary || "Juegos Digitales"}
                                        </p>
                                        <div className="purchase-sub-meta">
                                            <span className="items-count-text">
                                                {purchase.total_items || purchase.items_count || 1} {(purchase.total_items || purchase.items_count) === 1 ? "licencia" : "licencias"}
                                            </span>
                                            <span className="meta-dot">•</span>
                                            <span className="purchase-date-text">
                                                <FaCalendarAlt className="cal-icon" /> {formattedDate}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Desglose de Pago */}
                                <div className="purchase-card-body">
                                    <div className="purchase-price-box">
                                        <span className="price-label">Monto Total Pagado</span>
                                        <span className="total-price">{formatCurrency(purchase.total)}</span>
                                    </div>
                                </div>

                                {/* Acciones: Ver Detalle y Descargar Factura PDF */}
                                <div className="purchase-card-footer">
                                    <Link
                                        to={`/purchases/${purchase.id}`}
                                        className="details-btn-action"
                                        title="Ver detalle completo de la orden"
                                    >
                                        <FaEye /> Ver Detalle
                                    </Link>

                                    <button
                                        type="button"
                                        className="invoice-download-btn"
                                        onClick={(e) => handleDownloadInvoice(e, purchase.id)}
                                        disabled={isDownloading}
                                        title="Descargar Factura Oficial en PDF"
                                    >
                                        {isDownloading ? (
                                            <>
                                                <span className="mini-spinner"></span>
                                                <span>Descargando...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FaFilePdf className="pdf-icon" />
                                                <span>Factura PDF</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Purchases;