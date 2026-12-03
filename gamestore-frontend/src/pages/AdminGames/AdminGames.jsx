/**
 * @file AdminGames.jsx
 * @description Página administrativa de gestión completa del catálogo de videojuegos.
 * Permite crear, editar, duplicar, eliminar y reponer stock de juegos; configurar precios
 * y portadas por plataforma; subir/comprimir imágenes a WebP; gestionar trailers de YouTube;
 * crear editores/géneros en línea e importar metadatos e imágenes desde Steam.
 */

import { useEffect, useState } from "react";
import {
  getGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
  addGameStock,
  getGenres,
  createGenre,
  getPlatforms,
  getPublishers,
  createPublisher,
  getRequirements,
  searchExternalGames,
  getExternalGameDetails,
} from "../../api/game.api";

import { formatCurrency } from "../../utils/formatCurrency";
import { useAlert } from "../../context/AlertContext";
import AlertBanner from "../../components/Alert/AlertBanner";

import "./AdminGames.css";

// Plantilla base para una fila de configuración por plataforma
const EMPTY_PLATFORM = {
  platform_id: "",
  price: "",
  stock: "",
  cover_image_url: "",
};

// Plantilla base para una fila de trailer de YouTube
const EMPTY_TRAILER = { url: "" };

// Estado inicial limpio del formulario de creación/edición de videojuegos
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

/**
 * Extrae el ID de 11 caracteres de un video de YouTube a partir de una URL completa,
 * enlace corto (youtu.be), embed, Shorts o un ID directo.
 * @param {string} input - Enlace o identificador ingresado por el administrador.
 * @returns {string} ID extraído o el valor original si no coincide con los patrones conocidos.
 */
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

/**
 * Comprime y redimensiona una imagen del lado del cliente a formato WebP usando Canvas
 * para reducir el peso de subida. Si ya es WebP o falla la conversión, devuelve el archivo original.
 * @param {File} file - Archivo de imagen seleccionado.
 * @param {number} [maxWidth=1600] - Ancho máximo permitido manteniendo proporción.
 * @param {number} [quality=0.82] - Calidad de compresión WebP (0 a 1).
 * @returns {Promise<File>} Archivo comprimido en WebP o el archivo original.
 */
const compressImageToWebP = (file, maxWidth = 1600, quality = 0.82) => {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith("image/") || file.type === "image/webp") {
      resolve(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;

      // Redimensiona proporcionalmente solo si supera el ancho máximo
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name ? file.name.replace(/\.[^/.]+$/, "") : `img-${Date.now()}`;
          const compressedFile = new File([blob], `${baseName}.webp`, {
            type: "image/webp",
            lastModified: Date.now(),
          });
          resolve(compressedFile);
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
};

/**
 * Convierte un texto (como el título del juego) en un slug amigable para URL,
 * eliminando acentos y caracteres especiales.
 * @param {string} text - Texto de origen.
 * @returns {string} Slug normalizado en minúsculas separado por guiones.
 */
const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Componente principal de administración del catálogo de videojuegos.
 * Divide la vista en un formulario completo de alta/edición (izquierda) y un listado
 * filtrable con alertas de inventario y reposición rápida (derecha).
 */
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

  // Estados de archivos, URLs y vistas previas de portadas y galería
  const [mainCoverFile, setMainCoverFile] = useState(null);
  const [mainCoverUrl, setMainCoverUrl] = useState("");
  const [mainCoverPreview, setMainCoverPreview] = useState("");
  const [platformCoverFiles, setPlatformCoverFiles] = useState({});
  const [existingGalleryImages, setExistingGalleryImages] = useState([]);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");

  // Estados de llenado masivo, envío, búsqueda local e importación externa (Steam)
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkStock, setBulkStock] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [formError, setFormError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [externalQuery, setExternalQuery] = useState("");
  const [externalResults, setExternalResults] = useState([]);
  const [searchingExternal, setSearchingExternal] = useState(false);
  const [importingExternal, setImportingExternal] = useState(false);

  // Estados para creación rápida en línea de editores/géneros y control de reposición de stock
  const [showNewPublisherInput, setShowNewPublisherInput] = useState(false);
  const [newPublisherName, setNewPublisherName] = useState("");
  const [creatingPublisher, setCreatingPublisher] = useState(false);
  const [newGenreName, setNewGenreName] = useState("");
  const [creatingGenre, setCreatingGenre] = useState(false);
  const [stockFilter, setStockFilter] = useState("all"); // all | low | out
  const [restockGameId, setRestockGameId] = useState(null);
  const [restockAmount, setRestockAmount] = useState("10");
  const [restocking, setRestocking] = useState(false);

  // Umbral por debajo o igual al cual un juego se considera con stock bajo
  const LOW_STOCK_THRESHOLD = 5;

  // Evalúa si un juego está completamente agotado o tiene alguna plataforma en stock crítico
  const isGameOutOfStock = (game) => Number(game.stock) <= 0;
  const isGameLowStock = (game) => {
    const total = Number(game.stock);
    const minPlat =
      game.minPlatformStock !== undefined && game.minPlatformStock !== null
        ? Number(game.minPlatformStock)
        : total;
    return total > 0 && (total <= LOW_STOCK_THRESHOLD || minPlat <= LOW_STOCK_THRESHOLD);
  };

  const outOfStockCount = games.filter(isGameOutOfStock).length;
  const lowStockCount = games.filter(isGameLowStock).length;

  // Filtra el listado local por término de búsqueda (título, género, plataforma) y estado de stock
  const filteredGames = games.filter((game) => {
    const query = searchTerm.toLowerCase().trim();
    const titleMatches = (game.title || "").toLowerCase().includes(query);
    const genreMatches = (game.genres || "").toLowerCase().includes(query);
    const platformMatches = (game.platforms || "").toLowerCase().includes(query);
    const matchesSearch = !query || titleMatches || genreMatches || platformMatches;

    if (!matchesSearch) return false;
    if (stockFilter === "out") return isGameOutOfStock(game);
    if (stockFilter === "low") return isGameLowStock(game) || isGameOutOfStock(game);
    return true;
  });

  /**
   * Actualiza los campos escalares del formulario y autogenera el slug al escribir el título
   * cuando se está creando un juego nuevo.
   */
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

  /**
   * Marca o desmarca un género en la lista de IDs seleccionados del formulario.
   * @param {number|string} genreId - ID del género a alternar.
   */
  const handleGenreChange = (genreId) => {
    const numericId = Number(genreId);

    setFormData((prev) => ({
      ...prev,
      genres: prev.genres.includes(numericId)
        ? prev.genres.filter((id) => id !== numericId)
        : [...prev.genres, numericId],
    }));
  };

  /**
   * Actualiza un campo concreto (platform_id, price, stock o cover_image_url)
   * dentro de la fila de plataforma indicada.
   */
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

  // Agrega una nueva fila vacía de plataforma al formulario
  const addPlatformRow = () => {
    setFormData((prev) => ({
      ...prev,
      platforms: [...prev.platforms, { ...EMPTY_PLATFORM }],
    }));
  };

  // Elimina la fila de plataforma indicada y limpia su archivo de portada asociado si existía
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

  /**
   * Comprime y asocia un archivo de portada específica para una plataforma concreta,
   * descartando cualquier URL previa en esa fila.
   */
  const handlePlatformFileChange = async (index, file) => {
    if (!file) return;

    const compressed = await compressImageToWebP(file);
    setPlatformCoverFiles((prev) => ({
      ...prev,
      [index]: compressed,
    }));

    handlePlatformFieldChange(index, "cover_image_url", "");
  };

  /**
   * Procesa y comprime el archivo seleccionado como portada principal del videojuego.
   */
  const handleMainCoverChange = async (file) => {
    if (!file) return;

    const compressed = await compressImageToWebP(file);
    setMainCoverFile(compressed);
    setMainCoverUrl("");
    setMainCoverPreview(URL.createObjectURL(compressed));
  };

  /**
   * Asigna una URL externa directa como portada principal, descartando cualquier archivo subido.
   */
  const handleMainCoverUrlChange = (url) => {
    const cleanUrl = url.trim();
    setMainCoverUrl(url);
    setMainCoverFile(null);
    setMainCoverPreview(cleanUrl);
  };

  /**
   * Comprime y añade múltiples archivos de imagen a la galería de capturas del juego.
   */
  const handleGalleryChange = async (files) => {
    const selected = Array.from(files || []);
    if (!selected.length) return;

    const compressedFiles = await Promise.all(
      selected.map((file) => compressImageToWebP(file))
    );

    setGalleryFiles((prev) => [...prev, ...compressedFiles]);
    setGalleryPreviews((prev) => [
      ...prev,
      ...compressedFiles.map((file) => URL.createObjectURL(file)),
    ]);
  };

  /**
   * Parsea una o varias URLs (separadas por comas o saltos de línea) y las añade a la galería.
   */
  const handleAddGalleryUrls = () => {
    if (!galleryUrlInput.trim()) return;

    const urls = galleryUrlInput
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter((u) => u.startsWith("http://") || u.startsWith("https://"));

    if (urls.length > 0) {
      setExistingGalleryImages((prev) => [...prev, ...urls]);
      setGalleryUrlInput("");
    }
  };

  /**
   * Permite pegar imágenes directamente desde el portapapeles (Ctrl+V) en la sección de galería.
   */
  const handleGalleryPaste = async (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter(Boolean);

    if (imageFiles.length > 0) {
      e.preventDefault();
      await handleGalleryChange(imageFiles);
    }
  };

  /**
   * Aplica el precio y/o stock base masivo a todas las filas de plataforma configuradas.
   */
  const applyBulkPriceAndStock = () => {
    setFormData((prev) => ({
      ...prev,
      platforms: prev.platforms.map((p) => ({
        ...p,
        price: bulkPrice !== "" ? bulkPrice : p.price,
        stock: bulkStock !== "" ? bulkStock : p.stock,
      })),
    }));
  };

  /**
   * Añade automáticamente todas las plataformas del catálogo que aún no estén vinculadas al juego,
   * heredando el precio y stock base si están definidos.
   */
  const addAllCatalogPlatforms = () => {
    if (!catalog.platforms.length) return;
    setFormData((prev) => {
      const existingIds = new Set(prev.platforms.map((p) => Number(p.platform_id)).filter(Boolean));
      const newRows = catalog.platforms
        .filter((cp) => !existingIds.has(Number(cp.id)))
        .map((cp) => ({
          platform_id: cp.id,
          price: bulkPrice || prev.platforms[0]?.price || "",
          stock: bulkStock || prev.platforms[0]?.stock || "",
          cover_image_url: "",
        }));

      const cleanedCurrent = prev.platforms.filter((p) => p.platform_id);
      return {
        ...prev,
        platforms: [...cleanedCurrent, ...newRows],
      };
    });
  };

  // Elimina una imagen recién cargada (pendiente de subir) de la galería
  const removeGalleryPreview = (index) => {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Elimina una imagen ya existente o agregada por URL de la galería
  const removeExistingGalleryImage = (index) => {
    setExistingGalleryImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Gestión dinámica de filas de trailers de YouTube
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

  /**
   * Restablece completamente el formulario, archivos adjuntos, vistas previas y modo edición.
   */
  const resetForm = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setMainCoverFile(null);
    setMainCoverUrl("");
    setMainCoverPreview("");
    setPlatformCoverFiles({});
    setExistingGalleryImages([]);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setGalleryUrlInput("");
    setBulkPrice("");
    setBulkStock("");
    setFormError("");
  };

  /**
   * Valida y envía el formulario de creación o edición de videojuego en formato multipart/form-data.
   * Serializa relaciones (géneros, plataformas, trailers e imágenes existentes) y adjunta archivos
   * de portada principal, portadas por plataforma y nuevas capturas de galería.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      // Validación previa de que todos los enlaces de YouTube tengan un ID válido de 11 caracteres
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

      // Construcción del payload FormData con campos escalares y colecciones JSON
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

      // Prioriza el archivo local sobre la URL manual o la vista previa existente para la portada
      if (mainCoverFile) {
        gamePayload.append("image", mainCoverFile);
      } else if (mainCoverUrl.trim()) {
        gamePayload.append("cover_image_url", mainCoverUrl.trim());
      } else if (mainCoverPreview && mainCoverPreview.startsWith("http")) {
        gamePayload.append("cover_image_url", mainCoverPreview);
      }

      // Adjunta portadas personalizadas por índice de plataforma y archivos nuevos de galería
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

  /**
   * Obtiene el listado actualizado de videojuegos registrados para el panel derecho.
   */
  const loadGames = async () => {
    try {
      const data = await getGames({ limit: 100 });
      setGames(data.games || []);
    } catch (error) {
      console.error("Error al cargar juegos:", error);
    }
  };

  /**
   * Carga en paralelo los catálogos maestros (géneros, plataformas, editores y requisitos)
   * necesarios para poblar los selectores del formulario.
   */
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

  /**
   * Consulta el detalle completo de un juego y precarga el formulario para editarlo o duplicarlo.
   * Normaliza formatos heterogéneos de géneros, plataformas, trailers e imágenes provenientes de la API.
   * @param {Object} game - Objeto resumen del juego seleccionado en la lista.
   * @param {boolean} [isDuplicate=false] - Si es true, prepara un alta nueva clonando los datos.
   */
  const populateFormFromGame = async (game, isDuplicate = false) => {
    setLoadingEdit(true);
    setFormError("");

    try {
      const fullGame = await getGameById(game.id);

      setEditingId(isDuplicate ? null : fullGame.id);
      setMainCoverFile(null);
      setPlatformCoverFiles({});
      setGalleryFiles([]);
      setGalleryPreviews([]);

      // 1. CORRECCIÓN GÉNEROS: Soporta tanto Arrays nativos como Strings separados por comas
      let parsedGenres = [];
      if (Array.isArray(fullGame.genreIds)) {
        parsedGenres = fullGame.genreIds.map((g) => (typeof g === "object" ? Number(g.id) : Number(g)));
      } else if (Array.isArray(fullGame.genres)) {
        parsedGenres = fullGame.genres.map((g) => (typeof g === "object" ? Number(g.id) : Number(g)));
      } else if (fullGame.genre_ids || fullGame.genreIds) {
        const rawIds = fullGame.genre_ids || fullGame.genreIds;
        parsedGenres = String(rawIds)
          .split(",")
          .map((id) => Number(id.trim()))
          .filter(Boolean);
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

      const nextTitle = isDuplicate ? `${fullGame.title || ""} (Copia)` : fullGame.title || "";
      const nextSlug = isDuplicate ? slugify(nextTitle) : fullGame.slug || "";
      const coverUrl = fullGame.imageUrl || fullGame.coverImage || "";

      setFormData({
        title: nextTitle,
        description: fullGame.description || "",
        age_rating: fullGame.age_rating || fullGame.ageRating || "",
        developer: fullGame.developer || "",
        publisher_id: String(fullGame.publisher_id || fullGame.publisherId || ""),
        requirements_level_id: String(
          fullGame.requirements_level_id || fullGame.requirementsLevelId || ""
        ),
        release_year: fullGame.release_year || fullGame.releaseYear || "",
        slug: nextSlug,
        genres: parsedGenres,
        platforms: parsedPlatforms,
        trailers: parsedTrailers,
      });

      setMainCoverUrl(coverUrl);
      setMainCoverPreview(coverUrl);

      // 4. GALERÍA: Se extrae la propiedad de forma segura validando si es un array de objetos o strings
      setExistingGalleryImages(
        (fullGame.images || [])
          .map((img) => (typeof img === "object" ? img.image_url : img))
          .filter(Boolean)
      );

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Error al cargar juego:", error);
      setFormError("No se pudo cargar la información del juego.");
    } finally {
      setLoadingEdit(false);
    }
  };

  // Atajos para iniciar edición o duplicación sobre un juego existente
  const handleEditClick = (game) => populateFormFromGame(game, false);
  const handleDuplicateClick = (game) => populateFormFromGame(game, true);

  /**
   * Incrementa el stock de todas las plataformas de un juego desde el popover rápido de la tarjeta.
   * @param {number} gameId - ID del videojuego a reponer.
   * @param {number|null} [customAmount=null] - Cantidad fija (+5, +10) o null para usar `restockAmount`.
   */
  const handleQuickRestock = async (gameId, customAmount = null) => {
    const amount = Number(customAmount ?? restockAmount);
    if (!amount || amount <= 0) return;

    setRestocking(true);
    try {
      await addGameStock(gameId, amount);
      notifySuccess(
        `Se agregaron +${amount} unidades de stock a todas las plataformas del juego.`,
        "Stock Actualizado"
      );
      setRestockGameId(null);
      await loadGames();
    } catch (error) {
      notifyError("No se pudo actualizar el stock del juego.", "Error de Stock");
      console.error("Error en restock:", error);
    } finally {
      setRestocking(false);
    }
  };

  /**
   * Solicita confirmación mediante modal y elimina permanentemente un videojuego del catálogo.
   * @param {number} id - ID del videojuego a eliminar.
   */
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

  /**
   * Crea un nuevo editor (publisher) en línea desde el formulario, lo añade ordenado al catálogo
   * local y lo deja preseleccionado en el campo `publisher_id`.
   */
  const handleCreateQuickPublisher = async () => {
    const trimmed = newPublisherName.trim();
    if (!trimmed) return;

    setCreatingPublisher(true);
    try {
      const created = await createPublisher(trimmed);
      setCatalog((prev) => {
        const exists = prev.publishers.some((p) => Number(p.id) === Number(created.id));
        const nextPublishers = exists
          ? prev.publishers
          : [...prev.publishers, created].sort((a, b) => a.name.localeCompare(b.name));
        return { ...prev, publishers: nextPublishers };
      });
      setFormData((prev) => ({ ...prev, publisher_id: String(created.id) }));
      setNewPublisherName("");
      setShowNewPublisherInput(false);
      notifySuccess(`Editor "${created.name}" agregado y seleccionado.`, "Editor Creado");
    } catch (error) {
      notifyError("No se pudo crear el editor.", "Error");
      console.error("Error creando publisher:", error);
    } finally {
      setCreatingPublisher(false);
    }
  };

  /**
   * Crea un nuevo género/categoría en línea, lo inserta ordenado en el catálogo local
   * y lo marca automáticamente en el juego en curso.
   */
  const handleCreateQuickGenre = async () => {
    const trimmed = newGenreName.trim();
    if (!trimmed) return;

    setCreatingGenre(true);
    try {
      const created = await createGenre(trimmed);
      const numericId = Number(created.id);
      setCatalog((prev) => {
        const exists = prev.genres.some((g) => Number(g.id) === numericId);
        const nextGenres = exists
          ? prev.genres
          : [...prev.genres, created].sort((a, b) => a.name.localeCompare(b.name));
        return { ...prev, genres: nextGenres };
      });
      setFormData((prev) => ({
        ...prev,
        genres: prev.genres.includes(numericId)
          ? prev.genres
          : [...prev.genres, numericId],
      }));
      setNewGenreName("");
      notifySuccess(`Género "${created.name}" agregado y marcado.`, "Género Creado");
    } catch (error) {
      notifyError("No se pudo crear el género.", "Error");
      console.error("Error creando género:", error);
    } finally {
      setCreatingGenre(false);
    }
  };

  /**
   * Consulta títulos coincidentes en el catálogo externo de Steam para autocompletar el formulario.
   */
  const handleExternalSearch = async () => {
    const query = externalQuery.trim();
    if (!query) return;

    setSearchingExternal(true);
    try {
      const results = await searchExternalGames(query);
      setExternalResults(results || []);
    } catch (error) {
      notifyError("No se pudo buscar en el catálogo de Steam.", "Error de Búsqueda");
      console.error("Error buscando en Steam:", error);
    } finally {
      setSearchingExternal(false);
    }
  };

  /**
   * Importa metadatos, portada y capturas desde Steam por `appId`, mapeando géneros al catálogo
   * local y creando automáticamente el editor si aún no existe en la base de datos.
   * @param {number|string} appId - Identificador de aplicación en Steam.
   */
  const handleImportExternalGame = async (appId) => {
    setImportingExternal(true);
    try {
      const details = await getExternalGameDetails(appId);

      // Busca un editor coincidente en el catálogo local; si no existe, lo crea automáticamente
      let matchedPublisher = catalog.publishers.find(
        (p) =>
          p.name.toLowerCase().includes((details.publisherName || "").toLowerCase()) ||
          (details.publisherName || "").toLowerCase().includes(p.name.toLowerCase())
      );

      if (!matchedPublisher && details.publisherName) {
        try {
          const createdPub = await createPublisher(details.publisherName);
          matchedPublisher = createdPub;
          setCatalog((prev) => {
            const exists = prev.publishers.some((p) => Number(p.id) === Number(createdPub.id));
            return {
              ...prev,
              publishers: exists
                ? prev.publishers
                : [...prev.publishers, createdPub].sort((a, b) => a.name.localeCompare(b.name)),
            };
          });
        } catch (e) {
          console.error("No se pudo auto-crear el editor de Steam:", e);
        }
      }

      // Equivalencias español/inglés para empatar géneros de Steam con los slugs locales
      const genreMap = {
        acción: "action",
        action: "action",
        aventura: "adventure",
        adventure: "adventure",
        rol: "rpg",
        rpg: "rpg",
        estrategia: "strategy",
        strategy: "strategy",
        simulación: "simulation",
        simulation: "simulation",
        deportes: "sports",
        sports: "sports",
        carreras: "racing",
        racing: "racing",
        indie: "indie",
      };

      const matchedGenres = [];
      (details.genres || []).forEach((gName) => {
        const lower = gName.toLowerCase();
        const targetSlug = genreMap[lower] || slugify(lower);
        const found = catalog.genres.find(
          (cg) => cg.slug === targetSlug || cg.name.toLowerCase() === lower
        );
        if (found && !matchedGenres.includes(found.id)) {
          matchedGenres.push(found.id);
        }
      });

      // Limpiamos modo edición y cualquier residuo del juego anterior antes de cargar el nuevo de Steam
      setEditingId(null);
      setMainCoverFile(null);
      setPlatformCoverFiles({});
      setGalleryFiles([]);
      setGalleryPreviews([]);
      setGalleryUrlInput("");
      setBulkPrice("");
      setBulkStock("");
      setFormError("");

      setFormData({
        ...INITIAL_FORM,
        title: details.title || "",
        slug: slugify(details.title || ""),
        description: details.description || "",
        developer: details.developer || "",
        release_year: details.releaseYear || "",
        age_rating: details.ageRating || "12+",
        publisher_id: matchedPublisher ? String(matchedPublisher.id) : "",
        requirements_level_id: "",
        genres: matchedGenres,
        platforms: [{ ...EMPTY_PLATFORM }],
        trailers: [{ ...EMPTY_TRAILER }],
      });

      const nextCover = details.coverImage || "";
      setMainCoverUrl(nextCover);
      setMainCoverPreview(nextCover);
      setExistingGalleryImages(
        Array.isArray(details.screenshots) ? details.screenshots : []
      );

      setExternalResults([]);
      setExternalQuery("");
      notifySuccess(
        `Datos e imágenes de "${details.title}" cargados automáticamente. Solo asigna Editor, Requisitos y Precio/Stock.`,
        "Juego Importado"
      );
    } catch (error) {
      notifyError("No se pudieron importar los detalles del juego.", "Error al Importar");
      console.error("Error importando desde Steam:", error);
    } finally {
      setImportingExternal(false);
    }
  };

  // Carga inicial del listado de juegos y catálogos de referencia al montar la página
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
        {/* Columna izquierda: formulario de alta/edición e importador de Steam */}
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

          {/* Buscador e importador automático de datos e imágenes desde Steam */}
          <div className="external-import-box glass-panel">
            <label className="form-label external-import-title">
              Autocompletar datos e imágenes desde Steam (Opcional)
            </label>
            <div className="external-search-bar">
              <input
                type="text"
                value={externalQuery}
                onChange={(e) => setExternalQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleExternalSearch();
                  }
                }}
                placeholder="Escribe el nombre del juego (ej. Cyberpunk 2077, God of War...)"
                className="input-text-area"
              />
              <button
                type="button"
                className="secondary-btn quick-action-btn"
                onClick={handleExternalSearch}
                disabled={searchingExternal || importingExternal}
              >
                {searchingExternal ? "Buscando..." : "Buscar en Steam"}
              </button>
            </div>

            {externalResults.length > 0 && (
              <div className="external-results-list">
                {externalResults.map((item) => (
                  <div
                    key={item.appId}
                    className="external-result-item"
                    onClick={() => handleImportExternalGame(item.appId)}
                  >
                    {item.tinyImage && (
                      <img src={item.tinyImage} alt={item.title} />
                    )}
                    <span className="external-result-title">{item.title}</span>
                    <button
                      type="button"
                      className="secondary-btn quick-action-btn"
                      disabled={importingExternal}
                    >
                      {importingExternal ? "Importando..." : "Importar datos y fotos"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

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
                <div className="label-with-action">
                  <label className="form-label">Editor (Publisher)</label>
                  <button
                    type="button"
                    className="inline-link-btn"
                    onClick={() => setShowNewPublisherInput((prev) => !prev)}
                  >
                    {showNewPublisherInput ? "Cancelar" : "+ Nuevo editor"}
                  </button>
                </div>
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

                {showNewPublisherInput && (
                  <div className="quick-inline-create">
                    <input
                      type="text"
                      value={newPublisherName}
                      onChange={(e) => setNewPublisherName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCreateQuickPublisher();
                        }
                      }}
                      placeholder="Nombre del nuevo editor (ej. Sega, Sony...)"
                      className="input-text-area"
                    />
                    <button
                      type="button"
                      className="secondary-btn quick-action-btn"
                      onClick={handleCreateQuickPublisher}
                      disabled={creatingPublisher}
                    >
                      {creatingPublisher ? "..." : "Guardar"}
                    </button>
                  </div>
                )}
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
              <label className="form-label">Portada principal (Archivo o URL directa)</label>
              <div className="cover-input-group">
                <input
                  type="file"
                  accept="image/*"
                  className="file-input"
                  onChange={(e) =>
                    handleMainCoverChange(e.target.files?.[0] || null)
                  }
                />
                <input
                  type="url"
                  value={mainCoverUrl}
                  placeholder="O pega aquí la URL directa de la portada (https://...)"
                  onChange={(e) => handleMainCoverUrlChange(e.target.value)}
                  className="input-text-area"
                />
              </div>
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

              <div className="quick-inline-create genre-inline-create">
                <input
                  type="text"
                  value={newGenreName}
                  onChange={(e) => setNewGenreName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCreateQuickGenre();
                    }
                  }}
                  placeholder="¿Falta un género o categoría? Escríbelo aquí (ej. Metroidvania, Cooperativo...)"
                  className="input-text-area"
                />
                <button
                  type="button"
                  className="secondary-btn quick-action-btn"
                  onClick={handleCreateQuickGenre}
                  disabled={creatingGenre}
                >
                  {creatingGenre ? "Creando..." : "+ Crear y marcar"}
                </button>
              </div>
            </div>

            {/* Sección de precios, stock y portadas específicas por plataforma */}
            <div className="form-group-separator">
              <div className="section-header-flex">
                <label className="form-label section-title-label">
                  Configuración por Plataforma
                </label>
                <button
                  type="button"
                  className="secondary-btn quick-action-btn"
                  onClick={addAllCatalogPlatforms}
                >
                  + Agregar todas las plataformas
                </button>
              </div>

              <div className="bulk-platform-bar glass-panel">
                <span className="bulk-bar-label">Llenado rápido:</span>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={bulkPrice}
                  onChange={(e) => setBulkPrice(e.target.value)}
                  placeholder="Precio base ($)"
                  className="input-text-area"
                />
                <input
                  type="number"
                  min="0"
                  value={bulkStock}
                  onChange={(e) => setBulkStock(e.target.value)}
                  placeholder="Stock base"
                  className="input-text-area"
                />
                <button
                  type="button"
                  className="secondary-btn quick-action-btn"
                  onClick={applyBulkPriceAndStock}
                >
                  Aplicar a todas
                </button>
              </div>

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
                      Portada específica (Opcional: si se deja vacío usa la portada principal)
                    </label>
                    <div className="cover-input-group">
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
                      <input
                        type="url"
                        value={plat.cover_image_url || ""}
                        placeholder="O pega URL de portada específica..."
                        onChange={(e) =>
                          handlePlatformFieldChange(
                            index,
                            "cover_image_url",
                            e.target.value
                          )
                        }
                        className="input-text-area"
                      />
                    </div>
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

            {/* Sección de galería de capturas (archivos, URLs y pegado desde portapapeles) */}
            <div className="form-group-separator" onPaste={handleGalleryPaste}>
              <label className="form-label section-title-label">
                Galería de imágenes (Archivos, URLs o pegar con Ctrl+V)
              </label>

              <div className="gallery-url-bar">
                <input
                  type="text"
                  value={galleryUrlInput}
                  onChange={(e) => setGalleryUrlInput(e.target.value)}
                  placeholder="Pega una o varias URLs de imágenes separadas por coma..."
                  className="input-text-area"
                />
                <button
                  type="button"
                  className="secondary-btn quick-action-btn"
                  onClick={handleAddGalleryUrls}
                >
                  + Añadir URL(s)
                </button>
              </div>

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

            {/* Sección de trailers de YouTube con validación y miniatura automática */}
            <div className="form-group-separator">
              <label className="form-label section-title-label">
                Trailers de YouTube
              </label>

              {formData.trailers.map((trailer, index) => {
                const videoId = extractYoutubeVideoId(trailer.url);
                const isValidId = videoId && videoId.length === 11;

                return (
                  <div key={index} className="trailer-item-block">
                    <div className="trailer-row">
                      <input
                        type="text"
                        value={trailer.url}
                        placeholder="Pega enlace de YouTube, Shorts o ID del video..."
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
                    {isValidId && (
                      <div className="trailer-thumbnail-preview">
                        <img
                          src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                          alt="Vista previa de YouTube"
                        />
                        <span>ID detectado: {videoId}</span>
                      </div>
                    )}
                  </div>
                );
              })}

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

        {/* Columna derecha: listado del catálogo con alertas de stock, filtros y acciones rápidas */}
        <div className="admin-games-list-section glass-panel">
          <div className="list-header-row">
            <h2>Videojuegos Registrados ({games.length})</h2>
          </div>

          {/* Banner resumen cuando existen juegos agotados o con stock bajo */}
          {(outOfStockCount > 0 || lowStockCount > 0) && (
            <div className="stock-alert-banner">
              <div className="stock-alert-info">
                <strong>Alerta de Inventario:</strong>{" "}
                {outOfStockCount > 0 && (
                  <span className="alert-tag danger">
                    {outOfStockCount} agotado{outOfStockCount > 1 ? "s" : ""}
                  </span>
                )}
                {lowStockCount > 0 && (
                  <span className="alert-tag warning">
                    {lowStockCount} con poco stock (≤ {LOW_STOCK_THRESHOLD} unid.)
                  </span>
                )}
              </div>
              <button
                type="button"
                className="secondary-btn quick-action-btn"
                onClick={() =>
                  setStockFilter((prev) => (prev === "low" ? "all" : "low"))
                }
              >
                {stockFilter === "low" ? "Ver todos" : "Ver afectados"}
              </button>
            </div>
          )}

          <div className="admin-list-toolbar">
            <div className="admin-search-container">
              <input
                type="text"
                placeholder="Buscar por título, género o plataforma..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="admin-search-input input-text-area"
              />
            </div>

            <div className="stock-filter-pills">
              <button
                type="button"
                className={`filter-pill ${stockFilter === "all" ? "active" : ""}`}
                onClick={() => setStockFilter("all")}
              >
                Todos ({games.length})
              </button>
              <button
                type="button"
                className={`filter-pill warning ${stockFilter === "low" ? "active" : ""}`}
                onClick={() => setStockFilter("low")}
              >
                Poco Stock / Crítico ({lowStockCount + outOfStockCount})
              </button>
              <button
                type="button"
                className={`filter-pill danger ${stockFilter === "out" ? "active" : ""}`}
                onClick={() => setStockFilter("out")}
              >
                Agotados ({outOfStockCount})
              </button>
            </div>
          </div>

          <div className="admin-games-list">
            {filteredGames.length === 0 ? (
              <p className="no-games-alert">
                {games.length === 0
                  ? "No hay juegos registrados en el catálogo."
                  : "No se encontraron juegos que coincidan con el filtro actual."}
              </p>
            ) : (
              filteredGames.map((game) => {
                const isOut = isGameOutOfStock(game);
                const isLow = isGameLowStock(game);
                const isRestockingThis = restockGameId === game.id;

                return (
                  <div
                    key={game.id}
                    className={`admin-game-card ${isOut ? "card-out-stock" : isLow ? "card-low-stock" : ""}`}
                  >
                    <div className="admin-game-card-main">
                      {game.coverImage && (
                        <img
                          src={game.coverImage}
                          alt={game.title}
                          className="admin-game-thumb"
                        />
                      )}

                      <div className="admin-game-card-info">
                        <div className="admin-game-badges">
                          <span className="admin-game-genre">
                            {game.genres || "Sin género"}
                          </span>
                          {isOut && (
                            <span className="stock-badge out">AGOTADO</span>
                          )}
                          {!isOut && isLow && (
                            <span className="stock-badge low">POCO STOCK</span>
                          )}
                        </div>

                        <h3>{game.title}</h3>

                        <div className="admin-game-meta">
                          <span className="price">
                            {formatCurrency(game.price || 0)}
                          </span>
                          <span
                            className={`stock ${isOut ? "out" : isLow ? "low" : ""}`}
                          >
                            {isOut
                              ? "0 unid. (Sin stock)"
                              : `${game.stock} unid. totales`}
                          </span>
                        </div>

                        <div className="admin-game-platforms">
                          {game.platformStocks
                            ? `Stock por plataforma: ${game.platformStocks}`
                            : `Plataformas: ${game.platforms || "Ninguna"}`}
                        </div>
                      </div>
                    </div>

                    <div className="admin-game-card-right">
                      <div className="admin-game-card-actions">
                        <button
                          type="button"
                          className="secondary-btn restock-btn"
                          onClick={() =>
                            setRestockGameId(isRestockingThis ? null : game.id)
                          }
                          title="Agregar unidades de stock rápidamente"
                        >
                          + Stock
                        </button>
                        <button
                          className="secondary-btn edit-btn"
                          onClick={() => handleEditClick(game)}
                          disabled={loadingEdit}
                        >
                          Editar
                        </button>
                        <button
                          className="secondary-btn edit-btn"
                          onClick={() => handleDuplicateClick(game)}
                          disabled={loadingEdit}
                          title="Clonar datos de este juego para crear otro rápido"
                        >
                          Duplicar
                        </button>
                        <button
                          className="danger-btn delete-btn"
                          onClick={() => handleDelete(game.id)}
                        >
                          Eliminar
                        </button>
                      </div>

                      {isRestockingThis && (
                        <div className="quick-restock-popover">
                          <span className="restock-label">Sumar a cada plataforma:</span>
                          <div className="restock-controls">
                            <button
                              type="button"
                              className="secondary-btn mini-stock-btn"
                              onClick={() => handleQuickRestock(game.id, 5)}
                              disabled={restocking}
                            >
                              +5
                            </button>
                            <button
                              type="button"
                              className="secondary-btn mini-stock-btn"
                              onClick={() => handleQuickRestock(game.id, 10)}
                              disabled={restocking}
                            >
                              +10
                            </button>
                            <input
                              type="number"
                              min="1"
                              value={restockAmount}
                              onChange={(e) => setRestockAmount(e.target.value)}
                              className="input-text-area restock-input"
                            />
                            <button
                              type="button"
                              className="submit-btn mini-stock-btn"
                              onClick={() => handleQuickRestock(game.id)}
                              disabled={restocking}
                            >
                              {restocking ? "..." : "Aplicar"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminGames;
