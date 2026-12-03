/**
 * Componente de retroalimentación visual para errores de validación en formularios.
 * Presenta un bocadillo flotante accesible (`role="alert"`) posicionable junto al campo afectado.
 */
import React from "react";
import { FaExclamationCircle } from "react-icons/fa";
import "./ValidationBubble.css";

/**
 * ValidationBubble: Bocadillo flotante estilizado para mostrar advertencias/errores
 * de validación en campos de formulario con estética gamer/glassmorphism.
 * @param {object} props - Propiedades del bocadillo.
 * @param {string} [props.message] - Texto del error; si está vacío, el componente no se renderiza.
 * @param {string} [props.position="bottom"] - Posición relativa del bocadillo (ej. "bottom", "top").
 */
export default function ValidationBubble({ message, position = "bottom" }) {
  // Evita montar el contenedor si no existe un mensaje de validación activo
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
