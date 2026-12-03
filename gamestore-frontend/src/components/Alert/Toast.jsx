/**
 * @file Toast.jsx
 * @description Componente de notificación flotante individual (toast) con cierre
 * automático, barra de progreso animada y pausa inteligente al pasar el cursor.
 */

import { useEffect, useState, useRef } from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";

// Íconos asociados a cada nivel de notificación
const ICONS = {
  success: FaCheckCircle,
  error: FaExclamationCircle,
  warning: FaExclamationTriangle,
  info: FaInfoCircle,
};

// Títulos por defecto cuando el toast no especifica un título personalizado
const DEFAULT_TITLES = {
  success: "Éxito",
  error: "Error",
  warning: "Advertencia",
  info: "Información",
};

/**
 * Renderiza una notificación flotante con temporizador pausable y animación de salida.
 *
 * @param {Object} props
 * @param {Object} props.toast - Datos del toast (`id`, `type`, `title`, `message`, `duration`).
 * @param {Function} props.onClose - Callback que elimina el toast de la cola global por su `id`.
 * @returns {JSX.Element}
 */
export default function Toast({ toast, onClose }) {
  const { id, type = "info", title, message, duration = 4000 } = toast;
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);

  // Referencias mutables para llevar el control exacto del tiempo restante y los timers activos
  const remainingTimeRef = useRef(duration);
  const startTimeRef = useRef(Date.now());
  const timerRef = useRef(null);
  const progressIntervalRef = useRef(null);

  const IconComponent = ICONS[type] || FaInfoCircle;
  const displayTitle = title || DEFAULT_TITLES[type];

  /**
   * Inicia la transición CSS de salida y espera 280 ms antes de desmontar el toast.
   */
  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose(id);
    }, 280);
  };

  // Controla el cierre automático y actualiza suavemente la barra de progreso cada 25 ms
  useEffect(() => {
    if (duration <= 0) return;

    const startTimer = () => {
      startTimeRef.current = Date.now();
      timerRef.current = setTimeout(() => {
        handleClose();
      }, remainingTimeRef.current);

      const intervalMs = 25;
      progressIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        const currentRemaining = Math.max(0, remainingTimeRef.current - elapsed);
        const percent = (currentRemaining / duration) * 100;
        setProgress(percent);
      }, intervalMs);
    };

    if (!isPaused) {
      startTimer();
    }

    return () => {
      clearTimeout(timerRef.current);
      clearInterval(progressIntervalRef.current);
    };
  }, [isPaused, duration]);

  /**
   * Pausa la cuenta regresiva al pasar el ratón y guarda el tiempo restante exacto.
   */
  const handleMouseEnter = () => {
    if (duration <= 0) return;
    setIsPaused(true);
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    clearTimeout(timerRef.current);
    clearInterval(progressIntervalRef.current);
  };

  /**
   * Reanuda la cuenta regresiva cuando el cursor sale de la notificación.
   */
  const handleMouseLeave = () => {
    if (duration <= 0) return;
    setIsPaused(false);
  };

  return (
    <div
      className={`gs-toast gs-toast-${type} ${isLeaving ? "gs-toast-leaving" : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="alert"
    >
      <div className="gs-toast-icon">
        <IconComponent />
      </div>

      <div className="gs-toast-content">
        {displayTitle && <h4 className="gs-toast-title">{displayTitle}</h4>}
        {message && <p className="gs-toast-message">{message}</p>}
      </div>

      <button
        className="gs-toast-close"
        onClick={handleClose}
        aria-label="Cerrar notificación"
      >
        <FaTimes />
      </button>

      {duration > 0 && (
        <div className="gs-toast-progress">
          <div
            className="gs-toast-progress-bar"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
