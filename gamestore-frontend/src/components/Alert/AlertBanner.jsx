/**
 * @file AlertBanner.jsx
 * @description Banner de alerta en línea para mostrar mensajes de estado
 * (éxito, error, advertencia o información) dentro de formularios y vistas.
 */

import { useState, useEffect } from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";

// Mapa de íconos asociados a cada variante visual de la alerta
const ICONS = {
  success: FaCheckCircle,
  error: FaExclamationCircle,
  warning: FaExclamationTriangle,
  info: FaInfoCircle,
};

/**
 * Renderiza un banner de notificación inline con ícono, título opcional,
 * botón de cierre y animación opcional de sacudida ante errores.
 *
 * @param {Object} props
 * @param {"success"|"error"|"warning"|"info"} [props.type="error"] - Tipo visual de alerta.
 * @param {string} [props.title] - Título destacado opcional.
 * @param {string} props.message - Mensaje principal; si está vacío el banner no se renderiza.
 * @param {Function} [props.onClose] - Callback opcional para cerrar/descartar la alerta.
 * @param {boolean} [props.shake=true] - Activa una breve animación de sacudida en alertas de error.
 * @returns {JSX.Element|null}
 */
export default function AlertBanner({
  type = "error",
  title,
  message,
  onClose,
  shake = true,
}) {
  const [shouldShake, setShouldShake] = useState(false);

  // Dispara una sacudida breve (500 ms) cada vez que cambia un mensaje de error
  useEffect(() => {
    if (shake && type === "error" && message) {
      setShouldShake(true);
      const timer = setTimeout(() => setShouldShake(false), 500);
      return () => clearTimeout(timer);
    }
  }, [message, shake, type]);

  if (!message) return null;

  const IconComponent = ICONS[type] || FaInfoCircle;

  return (
    <div
      className={`gs-alert-banner gs-alert-${type} ${
        shouldShake ? "gs-alert-shake" : ""
      }`}
      role="alert"
    >
      <div className="gs-alert-icon">
        <IconComponent />
      </div>

      <div className="gs-alert-body">
        {title && <span className="gs-alert-title">{title}</span>}
        <span className="gs-alert-message">{message}</span>
      </div>

      {onClose && (
        <button
          type="button"
          className="gs-alert-close"
          onClick={onClose}
          aria-label="Cerrar alerta"
        >
          <FaTimes />
        </button>
      )}
    </div>
  );
}
