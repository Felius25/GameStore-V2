/**
 * @file ConfirmModal.jsx
 * @description Modal de diálogo de confirmación reutilizable, gestionado normalmente
 * desde AlertContext para confirmar acciones sensibles (eliminar, cerrar sesión, etc.).
 */

import { useEffect } from "react";
import {
  FaExclamationTriangle,
  FaQuestionCircle,
  FaTrashAlt,
  FaSignOutAlt,
} from "react-icons/fa";

/**
 * Muestra un cuadro modal accesible con botón de confirmación y cancelación.
 *
 * @param {Object} props
 * @param {Object|null} props.dialog - Configuración del diálogo (isOpen, title, subtitle, message, confirmText, cancelText, type).
 * @param {Function} props.onConfirm - Callback ejecutado al confirmar la acción.
 * @param {Function} props.onCancel - Callback ejecutado al cancelar, pulsar Escape o hacer clic fuera.
 * @returns {JSX.Element|null}
 */
export default function ConfirmModal({ dialog, onConfirm, onCancel }) {
  if (!dialog || !dialog.isOpen) return null;

  const {
    title = "Confirmar Acción",
    subtitle,
    message = "¿Estás seguro de que deseas continuar?",
    confirmText = "Confirmar",
    cancelText = "Cancelar",
    type = "primary", // "danger", "warning", "primary"
  } = dialog;

  // Permite cancelar el modal presionando la tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  /**
   * Selecciona el ícono más representativo según la severidad (`type`)
   * y palabras clave detectadas en el título o mensaje.
   *
   * @returns {JSX.Element} Ícono correspondiente a la acción.
   */
  const getIcon = () => {
    if (type === "danger") {
      if (title.toLowerCase().includes("eliminar") || message.toLowerCase().includes("eliminar")) {
        return <FaTrashAlt />;
      }
      return <FaExclamationTriangle />;
    }
    if (title.toLowerCase().includes("sesion") || title.toLowerCase().includes("sesión")) {
      return <FaSignOutAlt />;
    }
    if (type === "warning") {
      return <FaExclamationTriangle />;
    }
    return <FaQuestionCircle />;
  };

  return (
    <div
      className="gs-modal-backdrop"
      onClick={(e) => {
        // Cierra solo si el clic ocurrió directamente sobre el fondo semitransparente
        if (e.target === e.currentTarget) onCancel();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="gs-modal-card">
        {/* Cabecera del modal con ícono y títulos */}
        <div className="gs-modal-header">
          <div className={`gs-modal-icon-badge type-${type}`}>
            {getIcon()}
          </div>
          <div className="gs-modal-titles">
            {subtitle && <span className="gs-modal-subtitle">{subtitle}</span>}
            <h3 className="gs-modal-title">{title}</h3>
          </div>
        </div>

        {/* Cuerpo descriptivo de la confirmación */}
        <div className="gs-modal-message">
          {message}
        </div>

        {/* Botones de acción */}
        <div className="gs-modal-actions">
          <button
            type="button"
            className="gs-modal-btn-cancel secondary-btn"
            onClick={onCancel}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`gs-modal-btn-confirm type-${type}`}
            onClick={onConfirm}
            autoFocus
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
