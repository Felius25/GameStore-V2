import React from "react";
import { FaExclamationCircle } from "react-icons/fa";
import "./ValidationBubble.css";

/**
 * ValidationBubble: Bocadillo flotante estilizado para mostrar advertencias/errores
 * de validación en campos de formulario con estética gamer/glassmorphism.
 */
export default function ValidationBubble({ message, position = "bottom" }) {
  if (!message) return null;

  return (
    <div
      className={`validation-bubble-container bubble-pos-${position}`}
      role="alert"
      aria-live="polite"
    >
      <div className="validation-bubble-arrow" />
      <div className="validation-bubble-content">
        <FaExclamationCircle className="validation-bubble-icon" />
        <span className="validation-bubble-text">{message}</span>
      </div>
    </div>
  );
}
