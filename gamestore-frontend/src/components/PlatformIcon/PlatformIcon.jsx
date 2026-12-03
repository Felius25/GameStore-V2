/**
 * Componente utilitario que traduce el nombre de una plataforma de videojuegos
 * en su icono vectorial correspondiente.
 */
import { FaXbox, FaPlaystation, FaSteam, FaWindows } from "react-icons/fa";
import { BsNintendoSwitch } from "react-icons/bs"

import "./PlatformIcon.css"

/**
 * Renderiza el icono de la plataforma según coincidencias en su nombre normalizado.
 * Si la plataforma no coincide con ninguna conocida, muestra un texto de respaldo.
 * @param {object} props - Propiedades del componente.
 * @param {string} props.platform - Nombre de la plataforma (ej. "PC", "PlayStation 5", "Xbox").
 */
const PlatformIcon = ({ platform }) => {
  const name = platform?.toLowerCase().trim() || '';

  // Coincidencias por familia de plataforma
  if (name.includes('xbox')) {
    return <FaXbox className="platform-icon" />;
  }

  if (name.includes('playstation') || name.includes('ps') || name.includes('sony')) {
    return <FaPlaystation className="platform-icon" />;
  }

  if (name.includes('pc') || name.includes('windows') || name.includes('computer')) {
    return <FaWindows className="platform-icon" />;
  }

  if (name.includes('nintendo') || name.includes('switch')) {
    return <BsNintendoSwitch className="platform-icon" />;
  }

  if (name.includes('steam')) {
    return <FaSteam className="platform-icon" />;
  }

  // Fallback textual cuando la plataforma no está mapeada a un icono
  return <span style={{ fontSize: '10px', color: '#ff4a4a' }}>[{platform}]</span>;
};

export default PlatformIcon;