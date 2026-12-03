/**
 * Utilidad de enrutamiento para reiniciar la posición del scroll al navegar entre páginas.
 * Se monta dentro del Router para observar los cambios de `pathname` sin renderizar UI.
 */
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Componente que restablece el scroll al inicio de la página cada vez que cambia la ruta.
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  // Reinicia el scroll de forma instantánea en window y nodos raíz para compatibilidad entre navegadores
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
};

export default ScrollToTop;
