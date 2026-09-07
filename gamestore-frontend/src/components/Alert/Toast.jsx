import { useEffect, useState, useRef } from "react";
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

const DEFAULT_TITLES = {
  success: "Éxito",
  error: "Error",
  warning: "Advertencia",
  info: "Información",
};

export default function Toast({ toast, onClose }) {
  const { id, type = "info", title, message, duration = 4000 } = toast;
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);

  const remainingTimeRef = useRef(duration);
  const startTimeRef = useRef(Date.now());
  const timerRef = useRef(null);
  const progressIntervalRef = useRef(null);

  const IconComponent = ICONS[type] || FaInfoCircle;
  const displayTitle = title || DEFAULT_TITLES[type];

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose(id);
    }, 280);
  };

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

  const handleMouseEnter = () => {
    if (duration <= 0) return;
    setIsPaused(true);
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    clearTimeout(timerRef.current);
    clearInterval(progressIntervalRef.current);
  };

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
