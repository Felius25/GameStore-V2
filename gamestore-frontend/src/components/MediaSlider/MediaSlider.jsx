import { useState } from "react";
import { FaChevronLeft, FaChevronRight, FaPlay } from "react-icons/fa";
import "./MediaSlider.css";

const MediaSlider = ({ coverImage, images = [], trailers = [], title = "Juego" }) => {
  // Construimos la lista de elementos multimedia ANTES del useState
  const mediaItems = [];

  // 1. PRIMERO LA PORTADA: La agregamos al inicio para que ocupe el índice 0 de forma natural
  if (coverImage) {
    mediaItems.push({
      type: "cover", // Le damos un tipo único por si quieres darle un estilo especial
      url: coverImage,
    });
  }

  // 2. AGREGAR TRAILERS (Alta interacción, ahora van en segundo lugar)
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

  // 3. AGREGAR GALERÍA DE IMÁGENES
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

  // Ahora inicializamos el estado de forma segura. Siempre empezará en 0 (que ahora es la portada).
  const [activeIndex, setActiveIndex] = useState(0);

  // If there's absolutely no media, show a placeholder
  if (mediaItems.length === 0) {
    return (
      <div className="media-slider-placeholder">
        <span className="placeholder-text">Sin multimedia disponible</span>
      </div>
    );
  }

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % mediaItems.length);
  };

  const activeItem = mediaItems[activeIndex];

  return (
    <div className="media-slider-container">
      {/* Main Showcase Area */}
      <div className="media-slider-showcase">
        {activeItem.type === "trailer" ? (
          /* Agregamos key única basada en el videoId */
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
          /* Agregamos key única basada en la url de la imagen */
          <div className="media-image-wrapper" key={activeItem.url}>
            <div
              className="media-image-bg"
              style={{ backgroundImage: `url(${activeItem.url})` }}
            ></div>
            <img
              src={activeItem.url}
              /* Ajustamos el texto alternativo según el tipo (cover o image) */
              alt={`${title} ${activeItem.type === "cover" ? "Portada" : "Captura"} ${activeIndex + 1}`}
              className="media-img"
            />
          </div>
        )}

        {/* Navigation Arrows (only if more than 1 item) */}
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

      {/* Thumbnails strip (only if more than 1 item) */}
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
                /* Ajustamos el texto alternativo también en las miniaturas */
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