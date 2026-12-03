/**
 * Carrusel multimedia para la página de detalle de un juego.
 * Unifica portada, trailers embebidos de YouTube y galería de capturas en un único visor con miniaturas.
 */
import { useState } from "react";
import { FaChevronLeft, FaChevronRight, FaPlay } from "react-icons/fa";
import "./MediaSlider.css";

/**
 * Muestra los recursos visuales de un juego con navegación circular y tira de miniaturas.
 * @param {object} props - Propiedades del visor multimedia.
 * @param {string} [props.coverImage] - URL de la portada principal (se coloca primero).
 * @param {Array<string|object>} [props.images=[]] - Capturas adicionales (URL directa o `{ image_url }`).
 * @param {Array<object>} [props.trailers=[]] - Trailers de video con `video_id` y `provider` opcional.
 * @param {string} [props.title="Juego"] - Título del juego usado para accesibilidad (alt/title).
 */
const MediaSlider = ({ coverImage, images = [], trailers = [], title = "Juego" }) => {
  // Construimos la lista unificada de elementos multimedia en orden de prioridad: portada, trailers y capturas
  const mediaItems = [];

  // 1. Portada principal en el índice 0
  if (coverImage) {
    mediaItems.push({
      type: "cover", // Tipo diferenciado para aplicar estilos o textos alternativos específicos
      url: coverImage,
    });
  }

  // 2. Trailers de YouTube con su miniatura automática
  if (trailers && trailers.length > 0) {
    trailers.forEach((trailer) => {
      if (trailer.video_id) {
        mediaItems.push({
          type: "trailer",
          provider: trailer.provider || "youtube",
          videoId: trailer.video_id,
          thumbnail: `https://img.youtube.com/vi/${trailer.video_id}/mqdefault.jpg`,
        });
      }
    });
  }

  // 3. Galería de capturas (acepta tanto strings como objetos con `image_url`)
  if (images && images.length > 0) {
    images.forEach((img) => {
      const url = typeof img === 'object' ? img.image_url : img;
      if (url) {
        mediaItems.push({
          type: "image",
          url: url,
        });
      }
    });
  }

  // Índice del recurso visible actualmente (inicia en 0, que corresponde a la portada si existe)
  const [activeIndex, setActiveIndex] = useState(0);

  // Si no hay ningún recurso multimedia, se muestra un marcador de posición
  if (mediaItems.length === 0) {
    return (
      <div className="media-slider-placeholder">
        <span className="placeholder-text">Sin multimedia disponible</span>
      </div>
    );
  }

  /** Retrocede al elemento multimedia anterior de forma circular. */
  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  };

  /** Avanza al siguiente elemento multimedia de forma circular. */
  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % mediaItems.length);
  };

  const activeItem = mediaItems[activeIndex];

  return (
    <div className="media-slider-container">
      {/* Área principal de visualización (video embebido o imagen con fondo difuminado) */}
      <div className="media-slider-showcase">
        {activeItem.type === "trailer" ? (
          /* Key única basada en videoId para reiniciar el iframe al cambiar de trailer */
          <div className="media-video-wrapper" key={activeItem.videoId}>
            <iframe
              src={`https://www.youtube.com/embed/${activeItem.videoId}?autoplay=0&rel=0`}
              title={`${title} Trailer`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="media-iframe"
            ></iframe>
          </div>
        ) : (
          /* Key única basada en la URL para forzar la transición al cambiar de imagen */
          <div className="media-image-wrapper" key={activeItem.url}>
            <div
              className="media-image-bg"
              style={{ backgroundImage: `url(${activeItem.url})` }}
            ></div>
            <img
              src={activeItem.url}
              /* Texto alternativo diferenciado entre portada y captura */
              alt={`${title} ${activeItem.type === "cover" ? "Portada" : "Captura"} ${activeIndex + 1}`}
              className="media-img"
            />
          </div>
        )}

        {/* Flechas de navegación (solo se muestran si hay más de un elemento) */}
        {mediaItems.length > 1 && (
          <>
            <button
              className="media-nav-arrow left"
              onClick={handlePrev}
              aria-label="Anterior"
            >
              <FaChevronLeft size={24} />
            </button>
            <button
              className="media-nav-arrow right"
              onClick={handleNext}
              aria-label="Siguiente"
            >
              <FaChevronRight size={24} />
            </button>
          </>
        )}
      </div>

      {/* Tira inferior de miniaturas seleccionables */}
      {mediaItems.length > 1 && (
        <div className="media-slider-thumbnails scrollbar-hidden">
          {mediaItems.map((item, idx) => (
            <button
              key={idx}
              className={`media-thumbnail-btn ${idx === activeIndex ? "active" : ""}`}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Ver elemento multimedia ${idx + 1}`}
            >
              <img
                src={item.type === "trailer" ? item.thumbnail : item.url}
                /* Texto alternativo descriptivo según el tipo de recurso */
                alt={`Miniatura de ${item.type === "trailer" ? "trailer" : item.type === "cover" ? "portada" : "captura"} ${idx + 1}`}
                className="media-thumbnail-img"
              />
              {item.type === "trailer" && (
                <div className="thumbnail-play-overlay">
                  <FaPlay size={12} className="play-icon" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaSlider;