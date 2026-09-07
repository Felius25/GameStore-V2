import { useState, useEffect } from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";

const ICONS = {
  success: FaCheckCircle,
  error: FaExclamationCircle,
  warning: FaExclamationTriangle,
  info: FaInfoCircle,
};

export default function AlertBanner({
  type = "error",
  title,
  message,
  onClose,
  shake = true,
}) {
  const [shouldShake, setShouldShake] = useState(false);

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
