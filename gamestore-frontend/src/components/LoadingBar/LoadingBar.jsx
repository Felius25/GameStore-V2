/**
 * Indicadores de carga reutilizables con temática gamer para las distintas vistas de la aplicación.
 * Soporta barras simples y esqueletos (placeholders) para hero, sliders y catálogo.
 */
import { FaGamepad } from "react-icons/fa";
import "./LoadingBar.css";

/**
 * Renderiza el estado de carga según la variante solicitada.
 * @param {object} props - Propiedades de configuración del loader.
 * @param {"bar"|"top"|"hero"|"slider"|"catalog"} [props.variant="bar"] - Diseño visual del indicador.
 * @param {string} [props.message="Cargando..."] - Mensaje descriptivo mostrado junto a la barra.
 * @param {number} [props.cardsCount=4] - Cantidad de tarjetas skeleton en las variantes slider y catalog.
 */
const LoadingBar = ({
  variant = "bar", // "bar" | "top" | "hero" | "slider" | "catalog"
  message = "Cargando...",
  cardsCount = 4,
}) => {
  // Variante superior: barra delgada fija de progreso
  if (variant === "top") {
    return (
      <div className="gamer-top-bar" role="progressbar" aria-label="Cargando">
        <div className="gamer-top-bar-fill" />
      </div>
    );
  }

  // Variante hero: contenedor de carga para el carrusel de destacados
  if (variant === "hero") {
    return (
      <div className="gamer-loading-hero" role="status" aria-label="Cargando destacados">
        <div className="gamer-loading-container">
          <div className="gamer-loading-header">
            <span className="gamer-loading-icon">
              <FaGamepad />
            </span>
            <span className="gamer-loading-text">
              {message || "Cargando destacados"}
              <span className="gamer-loading-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>

          <div className="gamer-progress-track">
            <div className="gamer-progress-fill" />
          </div>
        </div>
      </div>
    );
  }

  // Variante slider: barra de carga acompañada de tarjetas placeholder horizontales
  if (variant === "slider") {
    return (
      <div className="gamer-loading-slider" role="status" aria-label="Cargando juegos">
        <div className="gamer-loading-container" style={{ padding: "0.5rem 0" }}>
          <div className="gamer-loading-header">
            <span className="gamer-loading-icon">
              <FaGamepad />
            </span>
            <span className="gamer-loading-text">
              {message || "Cargando juegos"}
              <span className="gamer-loading-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>

          <div className="gamer-progress-track">
            <div className="gamer-progress-fill" />
          </div>
        </div>

        <div className="gamer-slider-cards-placeholder">
          {Array.from({ length: cardsCount || 6 }).map((_, idx) => (
            <div key={idx} className="gamer-card-placeholder">
              <div className="gamer-card-placeholder-img" />
              <div className="gamer-card-placeholder-body">
                <div className="gamer-card-placeholder-line title" />
                <div className="gamer-card-placeholder-line subtitle" />
                <div className="gamer-card-placeholder-footer">
                  <div className="gamer-card-placeholder-chip price" />
                  <div className="gamer-card-placeholder-chip stock" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Variante catalog: barra de carga acompañada de una cuadrícula placeholder
  if (variant === "catalog") {
    return (
      <div className="gamer-loading-catalog" role="status" aria-label="Cargando catálogo">
        <div className="gamer-loading-container">
          <div className="gamer-loading-header">
            <span className="gamer-loading-icon">
              <FaGamepad />
            </span>
            <span className="gamer-loading-text">
              {message || "Sincronizando catálogo"}
              <span className="gamer-loading-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>

          <div className="gamer-progress-track">
            <div className="gamer-progress-fill" />
          </div>
        </div>

        <div className="gamer-catalog-grid-placeholder">
          {Array.from({ length: cardsCount || 8 }).map((_, idx) => (
            <div key={idx} className="gamer-catalog-card-placeholder" />
          ))}
        </div>
      </div>
    );
  }

  // Variante por defecto ("bar"): barra de carga en línea estándar
  return (
    <div className="gamer-loading-container" role="status" aria-label={message}>
      <div className="gamer-loading-header">
        <span className="gamer-loading-icon">
          <FaGamepad />
        </span>
        <span className="gamer-loading-text">
          {message}
          <span className="gamer-loading-dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </span>
      </div>

      <div className="gamer-progress-track">
        <div className="gamer-progress-fill" />
      </div>
    </div>
  );
};

export default LoadingBar;
