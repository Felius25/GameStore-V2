import { useState } from "react";
import { FaChevronLeft, FaChevronRight, FaPlay } from "react-icons/fa";
import "./MediaSlider.css";

const MediaSlider = ({ coverImage, images = [], trailers = [], title = "Juego" }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Build the list of media items
  const mediaItems = [];

  // 1. Add trailers first (high engagement)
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

  // 2. CORRECCIÓN GALERÍA: Cambiado 'img.cover_image' por 'img.image_url'
  if (images && images.length > 0) {
    images.forEach((img) => {
      // Soportamos tanto si viene como objeto { image_url: '...' } o como string de texto plano
      const url = typeof img === 'object' ? img.image_url : img;
      
      if (url) {
        mediaItems.push({
          type: "image",
          url: url,
        });
      }
    });
  }

  // 3. Fallback: Add coverImage if no other media is available, or as a general item
  if (mediaItems.length === 0 && coverImage) {
    mediaItems.push({
      type: "image",
      url: coverImage,
    });
  }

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
          <div className="media-video-wrapper">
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
          <div className="media-image-wrapper">
            <div 
              className="media-image-bg" 
              style={{ backgroundImage: `url(${activeItem.url})` }}
            ></div>
            <img
              src={activeItem.url}
              alt={`${title} Screenshot ${activeIndex + 1}`}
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
              <FaChevronLeft size={20} />
            </button>
            <button
              className="media-nav-arrow right"
              onClick={handleNext}
              aria-label="Siguiente"
            >
              <FaChevronRight size={20} />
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
                alt={`Thumbnail ${idx + 1}`}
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