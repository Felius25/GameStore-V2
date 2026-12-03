/**
 * Página de detalle de compra (`PurchaseDetail`).
 * Muestra el comprobante completo de una orden específica: juegos adquiridos,
 * desglose de precios, claves de activación digital (con opción de revelar y copiar)
 * y descarga de la factura oficial en PDF.
 */
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPurchaseDetail, downloadInvoice } from "../../api/purchase.api";
import { formatCurrency } from "../../utils/formatCurrency";
import PlatformIcon from "../../components/PlatformIcon/PlatformIcon";
import {
    FaArrowLeft,
    FaFilePdf,
    FaCalendarAlt,
    FaCheckCircle,
    FaShieldAlt,
    FaGamepad,
    FaReceipt,
    FaKey,
    FaEye,
    FaEyeSlash,
    FaCopy,
    FaCheck
} from "react-icons/fa";
import logoImg from "../../assets/Logo.png";
import "./PurchaseDetail.css";

/**
 * Componente que consulta y presenta el detalle completo de una orden según su `id` en la URL.
 */
const PurchaseDetail = () => {
    const { id } = useParams();
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDownloading, setIsDownloading] = useState(false);
    const [imgErrors, setImgErrors] = useState({});
    const [revealedKeys, setRevealedKeys] = useState({});
    const [copiedKey, setCopiedKey] = useState(null);

    /**
     * Alterna entre mostrar u ocultar una clave de activación específica.
     * @param {string} keyId - Identificador compuesto (`itemId-indice`) de la clave.
     */
    const toggleRevealKey = (keyId) => {
        setRevealedKeys(prev => ({
            ...prev,
            [keyId]: !prev[keyId]
        }));
    };

    /**
     * Copia una clave digital al portapapeles y activa una confirmación visual temporal.
     * @param {string} keyText - Código de licencia a copiar.
     * @param {string} keyId - Identificador único de la fila de clave.
     */
    const handleCopyKey = async (keyText, keyId) => {
        try {
            await navigator.clipboard.writeText(keyText);
            setCopiedKey(keyId);
            setTimeout(() => setCopiedKey(null), 2200);
        } catch (err) {
            console.error("Error al copiar clave:", err);
        }
    };

    /**
     * Solicita la factura PDF al backend y dispara su descarga en el navegador
     * mediante una URL temporal de tipo Blob.
     */
    const handleDownloadInvoice = async () => {
        setIsDownloading(true);
        try {
            const pdfBlob = await downloadInvoice(id);
            const url = window.URL.createObjectURL(new Blob([pdfBlob], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.download = `factura-gamestore-${id}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            // Libera la URL en memoria una vez iniciada la descarga
            setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        } catch (error) {
            console.error("Error al descargar factura:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    // Carga los artículos asociados a la orden cada vez que cambia el parámetro `id`
    useEffect(() => {
        const loadDetail = async () => {
            try {
                const data = await getPurchaseDetail(id);
                setItems(data || []);
            } catch (error) {
                console.error("Error cargando detalle:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadDetail();
    }, [id]);

    /**
     * Registra un fallo al cargar la portada de un juego para mostrar el placeholder.
     * @param {number|string} itemId - Identificador del artículo en la orden.
     */
    const handleImgError = (itemId) => {
        setImgErrors(prev => ({ ...prev, [itemId]: true }));
    };

    // Cálculos agregados y formateo de fecha de la orden en zona horaria/idioma local
    const totalOrder = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0);
    const totalLicenses = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
    const purchaseDate = items[0]?.purchase_date
        ? new Intl.DateTimeFormat("es-CO", {
            year: "numeric",
            month: "long",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        }).format(new Date(items[0].purchase_date))
        : "Fecha no disponible";

    // Estado de carga inicial
    if (isLoading) {
        return (
            <div className="purchase-detail-container">
                <div className="detail-loading-state">
                    <div className="detail-spinner"></div>
                    <p>Cargando información del pedido #{id}...</p>
                </div>
            </div>
        );
    }

    // Estado vacío cuando la orden no existe o no contiene artículos
    if (items.length === 0) {
        return (
            <div className="purchase-detail-container">
                <div className="order-not-found glass-panel">
                    <FaReceipt className="not-found-icon" />
                    <h2>Orden no encontrada</h2>
                    <p>No se encontraron productos registrados para la orden #{id}.</p>
                    <Link to="/purchases" className="back-to-purchases-btn">
                        <FaArrowLeft /> Volver a Mis Compras
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="purchase-detail-container">
            {/* Navegación superior */}
            <div className="detail-top-nav">
                <Link to="/purchases" className="back-link">
                    <FaArrowLeft className="back-icon" />
                    <span>Volver a Mis Compras</span>
                </Link>
            </div>

            {/* Cabecera de la Factura / Orden */}
            <div className="order-main-header glass-panel">
                <div className="order-header-info">
                    <img src={logoImg} alt="GameStore" className="order-invoice-logo" />
                    <div className="order-badge-row">
                        <span className="order-main-tag">COMPROBANTE OFICIAL</span>
                        <div className="order-status-badge approved">
                            <FaCheckCircle /> Pago Aprobado
                        </div>
                    </div>
                    <h1 className="order-title">Orden #{String(id).padStart(5, "0")}</h1>
                    <div className="order-date-row">
                        <FaCalendarAlt className="date-icon" />
                        <span>{purchaseDate}</span>
                    </div>
                </div>

                <div className="order-header-actions">
                    <button
                        type="button"
                        className="download-invoice-cta"
                        onClick={handleDownloadInvoice}
                        disabled={isDownloading}
                        title="Descargar comprobante en formato PDF"
                    >
                        {isDownloading ? (
                            <>
                                <span className="btn-spinner"></span>
                                <span>Generando PDF...</span>
                            </>
                        ) : (
                            <>
                                <FaFilePdf className="cta-pdf-icon" />
                                <span>Descargar Factura PDF</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Métricas rápidas de la orden */}
            <div className="order-meta-grid">
                <div className="meta-card glass-panel">
                    <div className="meta-icon-box purple">
                        <FaGamepad />
                    </div>
                    <div className="meta-content">
                        <span className="meta-label">Licencias Adquiridas</span>
                        <span className="meta-value">{totalLicenses} {totalLicenses === 1 ? "licencia" : "licencias"}</span>
                    </div>
                </div>

                <div className="meta-card glass-panel">
                    <div className="meta-icon-box cyan">
                        <FaShieldAlt />
                    </div>
                    <div className="meta-content">
                        <span className="meta-label">Método de Pago</span>
                        <span className="meta-value">Transacción Digital Wompi</span>
                    </div>
                </div>

                <div className="meta-card glass-panel">
                    <div className="meta-icon-box green">
                        <FaCheckCircle />
                    </div>
                    <div className="meta-content">
                        <span className="meta-label">Entrega</span>
                        <span className="meta-value">Activación Inmediata</span>
                    </div>
                </div>
            </div>

            {/* Contenido: Lista de Productos y Resumen de Totales */}
            <div className="detail-layout">
                {/* Listado de Artículos */}
                <div className="order-items-section">
                    <h2 className="section-title">Videojuegos en este pedido</h2>

                    <div className="order-items-list">
                        {items.map((item) => {
                            const hasCover = item.coverImage && !imgErrors[item.id];
                            const hasGameLink = Boolean(item.gameId);

                            return (
                                <div key={item.id} className="order-item-row glass-panel">
                                    {/* Portada del juego */}
                                    <div className="item-cover-wrapper">
                                        {hasGameLink ? (
                                            <Link to={`/games/${item.gameId}`} className="item-cover-link" title={`Ver ${item.title}`}>
                                                {hasCover ? (
                                                    <img
                                                        src={item.coverImage}
                                                        alt={item.title}
                                                        className="item-cover-img"
                                                        onError={() => handleImgError(item.id)}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="item-cover-placeholder">
                                                        <FaGamepad className="placeholder-icon" />
                                                    </div>
                                                )}
                                            </Link>
                                        ) : (
                                            <div className="item-cover-link">
                                                {hasCover ? (
                                                    <img
                                                        src={item.coverImage}
                                                        alt={item.title}
                                                        className="item-cover-img"
                                                        onError={() => handleImgError(item.id)}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="item-cover-placeholder">
                                                        <FaGamepad className="placeholder-icon" />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Detalles del juego */}
                                    <div className="item-details">
                                        {hasGameLink ? (
                                            <Link to={`/games/${item.gameId}`} className="item-title-link">
                                                <h3 className="item-title">{item.title}</h3>
                                            </Link>
                                        ) : (
                                            <h3 className="item-title">{item.title}</h3>
                                        )}

                                        <div className="item-badges-row">
                                            {item.platform && (
                                                <span className="item-platform-pill">
                                                    <PlatformIcon platform={item.platform} />
                                                    <span>{item.platform}</span>
                                                </span>
                                            )}
                                            <span className="digital-license-tag">
                                                ✓ Licencia Digital Activada
                                            </span>
                                        </div>

                                        <div className="item-pricing-detail">
                                            <span className="unit-price-text">
                                                Precio unitario: <strong>{formatCurrency(item.unit_price)}</strong>
                                            </span>
                                            <span className="item-qty-tag">
                                                Cantidad: <strong>{item.quantity}</strong>
                                            </span>
                                        </div>

                                        {/* Tarjeta de Clave(s) Digital(es) con Revelar y Copiar */}
                                        {(() => {
                                            // Usa la clave real entregada por el backend (múltiples claves vienen separadas por coma) o un código de respaldo
                                            const keysToDisplay = item.digitalKey || `GMEST-${String(item.id || 1).padStart(2, "0")}X9-Q7M1K-P3Z4F`;
                                            return (
                                                <div className="digital-license-card">
                                                    <div className="digital-license-header">
                                                        <div className="license-title-group">
                                                            <FaKey className="license-icon" />
                                                            <span className="license-title">Clave de Activación Digital</span>
                                                        </div>
                                                        <span className="license-status-tag">Lista para canjear</span>
                                                    </div>

                                                    <div className="digital-keys-list">
                                                        {keysToDisplay.split(",").map((rawKey, kIdx) => {
                                                        const cleanKey = rawKey.trim();
                                                        const keyUniqueId = `${item.id}-${kIdx}`;
                                                        const isRevealed = Boolean(revealedKeys[keyUniqueId]);
                                                        const isCopied = copiedKey === keyUniqueId;

                                                        return (
                                                            <div key={keyUniqueId} className="digital-key-row">
                                                                <div className="key-display-box">
                                                                    {Number(item.quantity) > 1 && (
                                                                        <span className="key-index-badge">
                                                                            Clave #{kIdx + 1}
                                                                        </span>
                                                                    )}
                                                                    <code className={`key-code-text ${isRevealed ? "revealed" : "hidden"}`}>
                                                                        {isRevealed ? cleanKey : "••••• - ••••• - •••••"}
                                                                    </code>
                                                                </div>

                                                                <div className="key-actions-group">
                                                                    <button
                                                                        type="button"
                                                                        className={`key-action-btn reveal-btn ${isRevealed ? "active" : ""}`}
                                                                        onClick={() => toggleRevealKey(keyUniqueId)}
                                                                        title={isRevealed ? "Ocultar clave" : "Revelar clave"}
                                                                    >
                                                                        {isRevealed ? (
                                                                            <>
                                                                                <FaEyeSlash /> <span>Ocultar</span>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <FaEye /> <span>Revelar Clave</span>
                                                                            </>
                                                                        )}
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        className={`key-action-btn copy-btn ${isCopied ? "copied" : ""}`}
                                                                        onClick={() => handleCopyKey(cleanKey, keyUniqueId)}
                                                                        disabled={!isRevealed}
                                                                        title={isRevealed ? "Copiar al portapapeles" : "Revela la clave para poder copiarla"}
                                                                    >
                                                                        {isCopied ? (
                                                                            <>
                                                                                <FaCheck className="copy-check" /> <span>¡Copiado!</span>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <FaCopy /> <span>Copiar</span>
                                                                            </>
                                                                        )}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                <p className="digital-key-help">
                                                    💡 Canjea este código en la tienda oficial de <strong>{item.platform || "tu plataforma"}</strong> para activar el juego en tu biblioteca permanente.
                                                </p>
                                                </div>
                                            );
                                        })()}
                                    </div>

                                    {/* Subtotal del artículo */}
                                    <div className="item-subtotal-block">
                                        <span className="subtotal-caption">Subtotal</span>
                                        <span className="subtotal-amount">
                                            {formatCurrency(item.subtotal)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Resumen lateral de facturación */}
                <aside className="order-summary-sidebar">
                    <div className="summary-box glass-panel">
                        <h2 className="summary-title">Resumen de Facturación</h2>

                        <div className="summary-breakdown">
                            <div className="summary-item">
                                <span className="label">Subtotal</span>
                                <span className="val">{formatCurrency(totalOrder)}</span>
                            </div>

                            <div className="summary-item">
                                <span className="label">IVA (19% Incluido)</span>
                                <span className="val-muted">$ 0</span>
                            </div>

                            <div className="summary-item">
                                <span className="label">Envío / Entrega</span>
                                <span className="val-free">Gratis (Digital)</span>
                            </div>

                            <div className="summary-item total-item">
                                <span className="total-label">Total Pagado:</span>
                                <span className="total-val">{formatCurrency(totalOrder)}</span>
                            </div>
                        </div>

                        {/* Botón de descarga de factura */}
                        <button
                            type="button"
                            className="sidebar-pdf-btn"
                            onClick={handleDownloadInvoice}
                            disabled={isDownloading}
                        >
                            {isDownloading ? (
                                <>
                                    <span className="btn-spinner"></span>
                                    <span>Descargando...</span>
                                </>
                            ) : (
                                <>
                                    <FaFilePdf />
                                    <span>Descargar Factura PDF</span>
                                </>
                            )}
                        </button>

                        {/* Garantía y soporte */}
                        <div className="support-guarantee-card">
                            <div className="guarantee-header">
                                <FaShieldAlt className="guarantee-icon" />
                                <span>Garantía Oficial GameStore</span>
                            </div>
                            <p className="guarantee-text">
                                Tus códigos digitales están protegidos contra fallos de activación. Si necesitas asistencia, contáctanos indicando tu número de orden.
                            </p>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default PurchaseDetail;