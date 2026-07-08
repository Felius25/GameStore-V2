import { useEffect, useState } from "react";
import { getGames, createGame, updateGame, deleteGame } from "../../api/game.api";

import { formatCurrency } from "../../utils/formatCurrency";

import "./AdminGames.css";

const AdminGames = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    stock: "",
    genre: "",
    platform: "",
    age_rating: "",
    coverImage: "",
  });

  const [games, setGames] = useState([]);
  const [editingId, setEditingId] = useState(null)
  const [image, setImage] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,

      [e.target.name]: e.target.value,
    });
  };
    

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const gameData =
      new FormData();

      gameData.append(
          "title",
          formData.title
      );

      gameData.append(
          "description",
          formData.description
      );

      gameData.append(
          "price",
          formData.price
      );

      gameData.append(
          "stock",
          formData.stock
      );

      gameData.append(
          "genre",
          formData.genre
      );

      gameData.append(
          "platform",
          formData.platform
      );

      gameData.append(
          "age_rating",
          formData.age_rating
      );

      if (image) {

          gameData.append(
              "image",
              image
          );
      }
      if (editingId) {

            await updateGame(
                editingId,
                gameData
            );

            alert(
                "Juego actualizado con exito"
            );

            setEditingId(
                null
            );

        } else {

            await createGame(
                gameData
            );

            alert(
                "Juego creado"
            );
        }
        
        handleCancelEdit();
        loadGames();

    } catch (error) {
      console.error(error);
    }
  };

  const loadGames = async () => {
    try {
      const data = await getGames();
      setGames(data.games);
    } catch (error) {
      console.error("Error al cargar juegos:", error);
    }
  };

  const handleEditClick = (game) => {
    setEditingId(game.id);
    setFormData({
      title: game.title || "",
      description: game.description || "",
      price: game.price || "",
      stock: game.stock || "",
      genre: game.genre || "",
      platform: game.platform || "",
      age_rating: game.age_rating || "",
      coverImage: game.coverImage || "",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setImage(null);
    setFormData({ title: "", description: "", price: "", stock: "", genre: "", coverImage: "" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("¿Estás seguro de que deseas eliminar este juego?");
    if (!confirmDelete) return;

    try {
      await deleteGame(id);
      alert("Juego eliminado");
      loadGames(); 
    } catch (error) {
      console.error("Error al eliminar el juego:", error);
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  return (
    <div className="admin-games-container">
      <div className="admin-games-header">
        <h1 className="admin-games-title">Gestión de Catálogo</h1>
        <button className="secondary-btn back-panel-btn" onClick={() => window.history.back()}>
          Volver al Panel
        </button>
      </div>

      <div className="admin-games-layout">
        {/* Left Column: Form Card */}
        <div className="admin-games-form-section glass-panel">
          <h2>{editingId ? "Editar Videojuego" : "Agregar Nuevo Videojuego"}</h2>
          
          <form onSubmit={handleSubmit} className="admin-game-form">
            <div className="form-group">
              <label className="form-label">Título del Juego</label>
              <input name="title" value={formData.title} placeholder="Ej. The Witcher 3" onChange={handleChange} required className="input-text-area"/>
            </div>

            <div className="form-group">
              <label className="form-label">Descripción</label>
              <textarea name="description" value={formData.description} placeholder="Describe la sinopsis, características del juego..." onChange={handleChange} rows="3" required className="description-textarea" />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Precio ($)</label>
                <input name="price" type="number" step="100" value={formData.price} placeholder="50.000" onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">Stock</label>
                <input name="stock" type="number" value={formData.stock} placeholder="100" onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Género / Categoría</label>
              <input name="genre" value={formData.genre} placeholder="Ej. RPG, Acción" onChange={handleChange} required  className="input-text-area"/>
            </div>

            <div className="form-group">
              <label className="form-label">Plataforma</label>
              <select name="platform" value={formData.platform} onChange={handleChange} className="Opciones">
                <option value="">-- Selecciona Plataforma --</option>
                <option value="PC">PC</option>
                <option value="Steam">Steam</option>
                <option value="Xbox">Xbox</option>
                <option value="PlayStation">PlayStation</option>
                <option value="Nintendo Switch">Nintendo Switch</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Edad</label>
              <select name="age_rating" value={formData.age_rating} onChange={handleChange} className="Opciones">
                <option value="">-- Selecciona Clasificación --</option>
                <option value="+3">+3</option>
                <option value="+7">+7</option>
                <option value="+12">+12</option>
                <option value="+16">+16</option>
                <option value="+18">+18</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Portada (Imagen)</label>
              <input
                type="file"
                accept="image/*"
                className="file-input"
                value={image === null ? "" : undefined}
                onChange={(e) =>
                  setImage(
                    e.target.files[0]
                  )
                }
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingId ? "Guardar Cambios" : "Crear Juego"}
              </button>

              {editingId && (
                <button type="button" className="secondary-btn cancel-btn" onClick={handleCancelEdit}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: Game Listing */}
        <div className="admin-games-list-section glass-panel">
          <h2>Videojuegos Registrados</h2>
          
          <div className="admin-games-list">
            {games.length === 0 ? (
              <p className="no-games-alert">No hay juegos registrados en el catálogo.</p>
            ) : (
              games.map((game) => (
                <div key={game.id} className="admin-game-card">
                  <div className="admin-game-card-info">
                    <span className="admin-game-genre">{game.genre}</span>
                    <h3>{game.title}</h3>
                    <div className="admin-game-meta">
                      <span className="price">{formatCurrency(game.price)}</span>
                      <span className={`stock ${game.stock <= 0 ? 'out' : ''}`}>
                        {game.stock <= 0 ? 'Sin stock' : `${game.stock} unid.`}
                      </span>
                    </div>
                  </div>

                  <div className="admin-game-card-actions">
                    <button className="secondary-btn edit-btn" onClick={() => handleEditClick(game)}>
                      Editar
                    </button>
                    <button className="danger-btn delete-btn" onClick={() => handleDelete(game.id)}>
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
