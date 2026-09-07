import { useEffect, useState } from "react";
import {
  getGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
  getGenres,
  getPlatforms,
  getPublishers,
  getRequirements,
} from "../../api/game.api";

import { formatCurrency } from "../../utils/formatCurrency";
import { useAlert } from "../../context/AlertContext";
import AlertBanner from "../../components/Alert/AlertBanner";

import "./AdminGames.css";

const EMPTY_PLATFORM = {
  platform_id: "",
  price: "",
  stock: "",
  cover_image_url: "",
};

const EMPTY_TRAILER = { url: "" };

const INITIAL_FORM = {
  title: "",
  description: "",
  age_rating: "",
  developer: "",
  publisher_id: "",
  requirements_level_id: "",
  release_year: "",
  slug: "",
  genres: [],
  platforms: [{ ...EMPTY_PLATFORM }],
  trailers: [{ ...EMPTY_TRAILER }],
};

const extractYoutubeVideoId = (input) => {
  if (!input) return "";

  const value = String(input).trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) {
    return value;
  }

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return match[1];
  }

  return value;
};

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const AdminGames = () => {
  const { success: notifySuccess, error: notifyError, confirm: confirmAction } = useAlert();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [games, setGames] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [catalog, setCatalog] = useState({
    genres: [],
    platforms: [],
    publishers: [],
    requirements: [],
  });

  const [mainCoverFile, setMainCoverFile] = useState(null);
  const [mainCoverPreview, setMainCoverPreview] = useState("");
  const [platformCoverFiles, setPlatformCoverFiles] = useState({});
  const [existingGalleryImages, setExistingGalleryImages] = useState([]);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [formError, setFormError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

    const filteredGames = games.filter((game) => {
    const titleMatches = game.title.toLowerCase().includes(searchTerm.toLowerCase().trim());
    const genreMatches = (game.genres || "").toLowerCase().includes(searchTerm.toLowerCase().trim());
    
    return titleMatches || genreMatches; // Busca por título o por género
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const next = { ...prev, [name]: value };

      if (name === "title" && !editingId) {
        next.slug = slugify(value);
      }

      return next;
    });
  };

  const handleGenreChange = (genreId) => {
    const numericId = Number(genreId);

    setFormData((prev) => ({
      ...prev,
      genres: prev.genres.includes(numericId)
        ? prev.genres.filter((id) => id !== numericId)
        : [...prev.genres, numericId],
    }));
  };

  const handlePlatformFieldChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedPlatforms = [...prev.platforms];
      updatedPlatforms[index] = {
        ...updatedPlatforms[index],
        [field]: value,
      };
      return { ...prev, platforms: updatedPlatforms };
    });
  };

  const addPlatformRow = () => {
    setFormData((prev) => ({
      ...prev,
      platforms: [...prev.platforms, { ...EMPTY_PLATFORM }],
    }));
  };

  const removePlatformRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      platforms: prev.platforms.filter((_, i) => i !== index),
    }));

    setPlatformCoverFiles((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const handlePlatformFileChange = (index, file) => {
    if (!file) return;

    setPlatformCoverFiles((prev) => ({
      ...prev,
      [index]: file,
    }));

    handlePlatformFieldChange(index, "cover_image_url", "");
  };

  const handleMainCoverChange = (file) => {
    if (!file) return;

    setMainCoverFile(file);
    setMainCoverPreview(URL.createObjectURL(file));
  };

  const handleGalleryChange = (files) => {
    const selected = Array.from(files || []);

    setGalleryFiles((prev) => [...prev, ...selected]);
    setGalleryPreviews((prev) => [
      ...prev,
      ...selected.map((file) => URL.createObjectURL(file)),
    ]);
  };

  const removeGalleryPreview = (index) => {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingGalleryImage = (index) => {
    setExistingGalleryImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const handleTrailerChange = (index, value) => {
    setFormData((prev) => {
      const updatedTrailers = [...prev.trailers];
      updatedTrailers[index] = { url: value };
      return { ...prev, trailers: updatedTrailers };
    });
  };

  const addTrailerRow = () => {
    setFormData((prev) => ({
      ...prev,
      trailers: [...prev.trailers, { ...EMPTY_TRAILER }],
    }));
  };

  const removeTrailerRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      trailers: prev.trailers.filter((_, i) => i !== index),
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setMainCoverFile(null);
    setMainCoverPreview("");
    setPlatformCoverFiles({});
    setExistingGalleryImages([]);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const trailerUrls = formData.trailers
        .map((trailer) => trailer.url.trim())
        .filter(Boolean);

      const invalidTrailer = trailerUrls.find(
        (url) => extractYoutubeVideoId(url).length !== 11
      );

      if (invalidTrailer) {
        throw new Error(
          "Una o más URLs de YouTube no son válidas. Usa enlaces completos o el ID del video."
        );
      }

      const gamePayload = new FormData();

      gamePayload.append("title", formData.title);
      gamePayload.append("description", formData.description);
      gamePayload.append("age_rating", formData.age_rating);
      gamePayload.append("developer", formData.developer);
      gamePayload.append("publisher_id", formData.publisher_id);
      gamePayload.append("requirements_level_id", formData.requirements_level_id);
      gamePayload.append("release_year", formData.release_year);
      gamePayload.append("slug", formData.slug);

      gamePayload.append(
        "genres",
        JSON.stringify(formData.genres.map(Number))
      );

      gamePayload.append(
        "platforms",
        JSON.stringify(
          formData.platforms.map((platform) => ({
            platform_id: Number(platform.platform_id),
            price: Number(platform.price),
            stock: Number(platform.stock),
            cover_image_url: platform.cover_image_url || null,
          }))
        )
      );

      gamePayload.append(
        "trailers",
        JSON.stringify(trailerUrls)
      );

      gamePayload.append(
        "existing_images",
        JSON.stringify(existingGalleryImages)
      );

      if (mainCoverFile) {
        gamePayload.append("image", mainCoverFile);
      }

      Object.entries(platformCoverFiles).forEach(([index, file]) => {
        gamePayload.append(`platform_cover_${index}`, file);
      });

      galleryFiles.forEach((file) => {
        gamePayload.append("gallery_images", file);
      });

      if (editingId) {
        await updateGame(editingId, gamePayload);
        notifySuccess("El videojuego ha sido actualizado con éxito.", "Juego Actualizado");
      } else {
        await createGame(gamePayload);
        notifySuccess("El videojuego ha sido creado y agregado al catálogo.", "Juego Creado");
      }

      resetForm();
      loadGames();
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Error al procesar el formulario";
      setFormError(message);
      notifyError(message, "Error en Formulario");
      console.error("Error al procesar el formulario:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const loadGames = async () => {
    try {
      const data = await getGames({ limit: 100 });
      setGames(data.games || []);
    } catch (error) {
      console.error("Error al cargar juegos:", error);
    }
  };

  const loadCatalog = async () => {
    try {
      const [genres, platforms, publishers, requirements] =
        await Promise.all([
          getGenres(),
          getPlatforms(),
          getPublishers(),
          getRequirements(),
        ]);

      setCatalog({ genres, platforms, publishers, requirements });
    } catch (error) {
      console.error("Error al cargar catálogo:", error);
    }
  };

  const handleEditClick = async (game) => {
    setLoadingEdit(true);
    setFormError("");

    try {
      const fullGame = await getGameById(game.id);

      setEditingId(fullGame.id);
      setMainCoverFile(null);
      setPlatformCoverFiles({});
      setGalleryFiles([]);
      setGalleryPreviews([]);

      // 1. CORRECCIÓN GÉNEROS: Soporta tanto Arrays nativos como Strings separados por comas
      let parsedGenres = [];
      if (Array.isArray(fullGame.genreIds)) {
        parsedGenres = fullGame.genreIds.map(Number);
      } else if (Array.isArray(fullGame.genres)) {
        parsedGenres = fullGame.genres.map(g => typeof g === 'object' ? Number(g.id) : Number(g));
      } else if (fullGame.genre_ids || fullGame.genreIds) {
        // Por si viene como un String crudo "1,2,3" desde la BD
        const rawIds = fullGame.genre_ids || fullGame.genreIds;
        parsedGenres = String(rawIds).split(',').map(id => Number(id.trim())).filter(Boolean);
      }

      // 2. CORRECCIÓN PLATAFORMAS: Forzamos que se guarden como Números para que hagan match con el selector
      const parsedPlatforms =
        Array.isArray(fullGame.platforms) && fullGame.platforms.length > 0
          ? fullGame.platforms.map((platform) => ({
              platform_id: Number(platform.platform_id || platform.platformId || 0) || "",
              price: platform.price ?? "",
              stock: platform.stock ?? "",
              cover_image_url: platform.cover_image_url || platform.coverImage || "",
            }))
          : [{ ...EMPTY_PLATFORM }];

      // 3. TRAILERS: Se mapea correctamente la URL completa para el campo de texto
      const parsedTrailers =
        Array.isArray(fullGame.trailers) && fullGame.trailers.length > 0
          ? fullGame.trailers.map((trailer) => ({
              url: trailer.video_id
                ? `https://www.youtube.com/watch?v=${trailer.video_id}`
                : trailer.url || "",
            }))
          : [{ ...EMPTY_TRAILER }];

      setFormData({
        title: fullGame.title || "",
        description: fullGame.description || "",
        age_rating: fullGame.age_rating || fullGame.ageRating || "",
        developer: fullGame.developer || "",
        publisher_id: String(fullGame.publisher_id || fullGame.publisherId || ""),
        requirements_level_id: String(
          fullGame.requirements_level_id || fullGame.requirementsLevelId || ""
        ),
        release_year: fullGame.release_year || fullGame.releaseYear || "",
        slug: fullGame.slug || "",
        genres: parsedGenres,
        platforms: parsedPlatforms,
        trailers: parsedTrailers,
      });

      setMainCoverPreview(fullGame.imageUrl || fullGame.coverImage || "");
      
      // 4. GALERÍA: Se extrae la propiedad de forma segura validando si es un array de objetos o strings
      setExistingGalleryImages(
        (fullGame.images || []).map((img) => typeof img === 'object' ? img.image_url : img).filter(Boolean)
      );
      
    } catch (error) {
      console.error("Error al cargar juego para edición:", error);
      setFormError("No se pudo cargar la información del juego.");
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = await confirmAction({
      title: "Eliminar Videojuego",
      subtitle: "Catálogo",
      message: "¿Estás seguro de que deseas eliminar este juego del catálogo? Esta acción no se puede deshacer.",
      confirmText: "Eliminar Juego",
      cancelText: "Cancelar",
      type: "danger",
    });
    if (!confirmDelete) return;

    try {
      await deleteGame(id);
      notifySuccess("El videojuego ha sido eliminado del catálogo.", "Juego Eliminado");

      if (editingId === id) {
        resetForm();
      }

      loadGames();
    } catch (error) {
      notifyError("No se pudo eliminar el juego.", "Error al Eliminar");
      console.error("Error al eliminar el juego:", error);
    }
  };

  useEffect(() => {
    loadGames();
    loadCatalog();
  }, []);

  return (
    <div className="admin-games-container">
      <div className="admin-games-header">
        <h1 className="admin-games-title">Gestión de Catálogo</h1>
        <button
          className="secondary-btn back-panel-btn"
          onClick={() => window.history.back()}
        >
          Volver al Panel
        </button>
      </div>

      <div className="admin-games-layout">
        <div className="admin-games-form-section glass-panel">
          <h2>
            {editingId ? "Editar Videojuego" : "Agregar Nuevo Videojuego"}
          </h2>

          <AlertBanner
            type="error"
            title="Error en Formulario"
            message={formError}
            onClose={() => setFormError("")}
          />

          <form onSubmit={handleSubmit} className="admin-game-form">
            <div className="form-group">
              <label className="form-label">Título del Juego</label>
              <input
                name="title"
                value={formData.title}
                placeholder="Ej. The Witcher 3"
                onChange={handleChange}
                required
                className="input-text-area"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Descripción</label>
              <textarea
                name="description"
                value={formData.description}
                placeholder="Describe la sinopsis, características del juego..."
                onChange={handleChange}
                rows="4"
                required
                className="description-textarea"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Desarrollador</label>
                <input
                  name="developer"
                  value={formData.developer}
                  placeholder="Ej. CD Projekt Red"
                  onChange={handleChange}
                  required
                  className="input-text-area"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Año de Lanzamiento</label>
                <input
                  name="release_year"
                  type="number"
                  min="1950"
                  max="2100"
                  value={formData.release_year}
                  placeholder="Ej. 2015"
                  onChange={handleChange}
                  required
                  className="input-text-area"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Editor (Publisher)</label>
                <select
                  name="publisher_id"
                  value={formData.publisher_id}
                  onChange={handleChange}
                  className="Opciones"
                  required
                >
                  <option value="">-- Selecciona editor --</option>
                  {catalog.publishers.map((publisher) => (
                    <option key={publisher.id} value={publisher.id}>
                      {publisher.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Requisitos del sistema</label>
                <select
                  name="requirements_level_id"
                  value={formData.requirements_level_id}
                  onChange={handleChange}
                  className="Opciones"
                  required
                >
                  <option value="">-- Selecciona nivel --</option>
                  {catalog.requirements.map((req) => (
                    <option key={req.id} value={req.id}>
                      {req.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Edad (Clasificación)</label>
                <select
                  name="age_rating"
                  value={formData.age_rating}
                  onChange={handleChange}
                  className="Opciones"
                  required
                >
                  <option value="">-- Selecciona Clasificación --</option>
                  <option value="3+">3+</option>
                  <option value="7+">7+</option>
                  <option value="12+">12+</option>
                  <option value="16+">16+</option>
                  <option value="18+">18+</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Slug (URL amigable)</label>
                <input
                  name="slug"
                  value={formData.slug}
                  placeholder="ej-the-witcher-3"
                  onChange={handleChange}
                  required
                  className="input-text-area"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Portada principal (Cloudinary)</label>
              <input
                type="file"
                accept="image/*"
                className="file-input"
                onChange={(e) =>
                  handleMainCoverChange(e.target.files?.[0] || null)
                }
              />
              {mainCoverPreview && (
                <img
                  src={mainCoverPreview}
                  alt="Vista previa portada"
                  className="image-preview"
                />
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Géneros / Categorías</label>
              <div className="genres-checkbox-grid">
                {catalog.genres.map((genre) => (
                  <label key={genre.id} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.genres.includes(genre.id)}
                      onChange={() => handleGenreChange(genre.id)}
                    />
                    {genre.name}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group-separator">
              <label className="form-label section-title-label">
                Configuración por Plataforma
              </label>

              {formData.platforms.map((plat, index) => (
                <div key={index} className="platform-dynamic-row glass-panel">
                  <div className="form-row platform-fields-row">
                    <div className="form-group">
                      <label className="form-label">Plataforma</label>
                      <select
                        value={plat.platform_id}
                        onChange={(e) =>
                          handlePlatformFieldChange(
                            index,
                            "platform_id",
                            e.target.value
                          )
                        }
                        className="Opciones"
                        required
                      >
                        <option value="">-- Selecciona --</option>
                        {catalog.platforms.map((platform) => (
                          <option key={platform.id} value={platform.id}>
                            {platform.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Precio ($)</label>
                      <input
                        type="number"
                        step="100"
                        min="0"
                        value={plat.price}
                        placeholder="50000"
                        onChange={(e) =>
                          handlePlatformFieldChange(
                            index,
                            "price",
                            e.target.value
                          )
                        }
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Stock</label>
                      <input
                        type="number"
                        min="0"
                        value={plat.stock}
                        placeholder="100"
                        onChange={(e) =>
                          handlePlatformFieldChange(
                            index,
                            "stock",
                            e.target.value
                          )
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Portada específica de esta plataforma
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      className="file-input"
                      onChange={(e) =>
                        handlePlatformFileChange(
                          index,
                          e.target.files?.[0] || null
                        )
                      }
                    />
                    {plat.cover_image_url && !platformCoverFiles[index] && (
                      <img
                        src={plat.cover_image_url}
                        alt={`Portada plataforma ${index + 1}`}
                        className="image-preview small"
                      />
                    )}
                  </div>

                  {formData.platforms.length > 1 && (
                    <button
                      type="button"
                      className="danger-btn delete-btn"
                      onClick={() => removePlatformRow(index)}
                    >
                      Quitar esta plataforma
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                className="secondary-btn add-row-btn"
                onClick={addPlatformRow}
              >
                + Vincular otra plataforma
              </button>
            </div>

            <div className="form-group-separator">
              <label className="form-label section-title-label">
                Galería de imágenes (Cloudinary)
              </label>

              {existingGalleryImages.length > 0 && (
                <div className="gallery-preview-grid">
                  {existingGalleryImages.map((url, index) => (
                    <div key={`existing-${index}`} className="gallery-preview-item">
                      <img src={url} alt={`Galería ${index + 1}`} />
                      <button
                        type="button"
                        className="danger-btn remove-image-btn"
                        onClick={() => removeExistingGalleryImage(index)}
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                multiple
                className="file-input"
                onChange={(e) => handleGalleryChange(e.target.files)}
              />

              {galleryPreviews.length > 0 && (
                <div className="gallery-preview-grid">
                  {galleryPreviews.map((url, index) => (
                    <div key={`new-${index}`} className="gallery-preview-item">
                      <img src={url} alt={`Nueva imagen ${index + 1}`} />
                      <button
                        type="button"
                        className="danger-btn remove-image-btn"
                        onClick={() => removeGalleryPreview(index)}
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group-separator">
              <label className="form-label section-title-label">
                Trailers de YouTube
              </label>

              {formData.trailers.map((trailer, index) => (
                <div key={index} className="trailer-row">
                  <input
                    type="url"
                    value={trailer.url}
                    placeholder="https://www.youtube.com/watch?v=..."
                    onChange={(e) => handleTrailerChange(index, e.target.value)}
                    className="input-text-area"
                  />
                  {formData.trailers.length > 1 && (
                    <button
                      type="button"
                      className="danger-btn delete-btn"
                      onClick={() => removeTrailerRow(index)}
                    >
                      Quitar
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                className="secondary-btn add-row-btn"
                onClick={addTrailerRow}
              >
                + Agregar trailer
              </button>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="submit-btn"
                disabled={submitting || loadingEdit}
              >
                {submitting
                  ? "Guardando..."
                  : editingId
                    ? "Guardar Cambios"
                    : "Crear Juego"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-btn cancel-btn"
                  onClick={resetForm}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-games-list-section glass-panel">
          <h2>Videojuegos Registrados</h2>

          {/* 1. Input del buscador */}
          <div className="admin-search-container">
            <input
              type="text"
              placeholder="Buscar juego por título o género..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-search-input"
            />
          </div>

          {/* 2. Tu lista adaptada */}
          <div className="admin-games-list">
            {filteredGames.length === 0 ? (
              <p className="no-games-alert">
                {games.length === 0 
                  ? "No hay juegos registrados en el catálogo." 
                  : "No se encontraron juegos que coincidan con la búsqueda."}
              </p>
            ) : (
              filteredGames.map((game) => (
                <div key={game.id} className="admin-game-card">
                  <div className="admin-game-card-info">
                    <span className="admin-game-genre">
                      {game.genres || "Sin género"}
                    </span>
                    <h3>{game.title}</h3>
                    <div className="admin-game-meta">
                      <span className="price">
                        {formatCurrency(game.price || 0)}
                      </span>
                      <span
                        className={`stock ${Number(game.stock) <= 0 ? "out" : ""}`}
                      >
                        {Number(game.stock) <= 0
                          ? "Sin stock"
                          : `${game.stock} unid.`}
                      </span>
                    </div>
                    <div className="admin-game-platforms">
                      Plataformas: {game.platforms || "Ninguna"}
                    </div>
                  </div>

                  <div className="admin-game-card-actions">
                    <button
                      className="secondary-btn edit-btn"
                      onClick={() => handleEditClick(game)}
                      disabled={loadingEdit}
                    >
                      Editar
                    </button>
                    <button
                      className="danger-btn delete-btn"
                      onClick={() => handleDelete(game.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminGames;
