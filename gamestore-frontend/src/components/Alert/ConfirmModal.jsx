import { useEffect } from "react";
import {
  FaExclamationTriangle,
  FaQuestionCircle,
  FaTrashAlt,
  FaSignOutAlt,
} from "react-icons/fa";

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

  // Keyboard navigation: Escape cancels, Enter confirms
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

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
        if (e.target === e.currentTarget) onCancel();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="gs-modal-card">
        <div className="gs-modal-header">
          <div className={`gs-modal-icon-badge type-${type}`}>
            {getIcon()}
          </div>
          <div className="gs-modal-titles">
            {subtitle && <span className="gs-modal-subtitle">{subtitle}</span>}
            <h3 className="gs-modal-title">{title}</h3>
          </div>
        </div>

        <div className="gs-modal-message">
          {message}
        </div>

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
