/**
 * Contexto global del carrito de compras de GameStore.
 * Soporta un modo híbrido: persiste el carrito en `localStorage` para usuarios invitados,
 * sincroniza automáticamente esos ítems con el backend al iniciar sesión y realiza
 * operaciones contra la API cuando existe un usuario autenticado.
 */
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import {
    getCart as getCartApi,
    addToCart as addToCartApi,
    updateCartItem as updateCartItemApi,
    deleteCartItem as deleteCartItemApi
} from "../api/cart.api";

const CartContext = createContext();

// Clave de localStorage utilizada para almacenar el carrito en modo invitado
const GUEST_CART_STORAGE_KEY = "gamestore_guest_cart";

/**
 * Lee y valida el carrito de invitado desde `localStorage`, recalculando su total.
 * @returns {{ items: Array, total: number }} Estructura normalizada del carrito local.
 */
const getGuestCartFromStorage = () => {
    try {
        const raw = localStorage.getItem(GUEST_CART_STORAGE_KEY);
        if (!raw) return { items: [], total: 0 };
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) {
            const total = parsed.items.reduce(
                (acc, it) => acc + (Number(it.subtotal) || 0),
                0
            );
            return { items: parsed.items, total };
        }
    } catch (err) {
        console.error("Error al leer el carrito de invitado:", err);
    }
    return { items: [], total: 0 };
};

/**
 * Recalcula el total y persiste el carrito de invitado actualizado en `localStorage`.
 * @param {{ items: Array }} cartData - Datos del carrito a guardar.
 * @returns {{ items: Array, total: number }} Carrito limpio y sincronizado con el total.
 */
const saveGuestCartToStorage = (cartData) => {
    try {
        const total = (cartData.items || []).reduce(
            (acc, it) => acc + (Number(it.subtotal) || 0),
            0
        );
        const cleanCart = { items: cartData.items || [], total };
        localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(cleanCart));
        return cleanCart;
    } catch (err) {
        console.error("Error al guardar el carrito de invitado:", err);
        return cartData;
    }
};

/**
 * Proveedor que centraliza el estado y las operaciones del carrito de compras
 * (agregar, actualizar cantidad, eliminar, vaciar y recargar) para invitados y usuarios autenticados.
 */
export const CartProvider = ({ children }) => {
    const { token, user } = useAuth();
    const [cart, setCart] = useState({ items: [], total: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);

    /**
     * Obtiene el carrito actualizado desde el backend (si hay sesión) o desde `localStorage` (invitado).
     * @returns {Promise<{ items: Array, total: number }>} Estado actualizado del carrito.
     */
    const fetchCart = useCallback(async () => {
        if (token && user) {
            try {
                const data = await getCartApi();
                const formatted = data || { items: [], total: 0 };
                setCart(formatted);
                return formatted;
            } catch (err) {
                console.error("Error al obtener carrito del usuario:", err);
                return { items: [], total: 0 };
            }
        } else {
            const guest = getGuestCartFromStorage();
            setCart(guest);
            return guest;
        }
    }, [token, user]);

    // Sincronizar carrito de invitado al iniciar sesión o cargar el carrito según el estado de autenticación
    useEffect(() => {
        let isMounted = true;

        const initializeCart = async () => {
            setIsLoading(true);
            if (token && user) {
                // Si el usuario tenía ítems guardados como invitado, se transfieren uno a uno al backend
                const guest = getGuestCartFromStorage();
                if (guest.items && guest.items.length > 0) {
                    setIsSyncing(true);
                    for (const item of guest.items) {
                        try {
                            await addToCartApi(item.game_platform_id, item.quantity);
                        } catch (err) {
                            console.warn("No se pudo sincronizar el item al carrito del usuario:", item, err);
                        }
                    }
                    // Limpia el carrito local una vez intentada la migración para evitar duplicados
                    localStorage.removeItem(GUEST_CART_STORAGE_KEY);
                    setIsSyncing(false);
                }
                if (isMounted) {
                    await fetchCart();;
                }
            } else {
                if (isMounted) {
                    const guest = getGuestCartFromStorage();
                    setCart(guest);
                }
            }
            if (isMounted) {
                setIsLoading(false);
            }
        };

        initializeCart();

        // Bandera de limpieza para evitar actualizaciones de estado tras desmontar el proveedor
        return () => {
            isMounted = false;
        };
    }, [token, user?.id, fetchCart]);

    /**
     * Agrega un juego/plataforma al carrito.
     * En usuarios autenticados delega al backend; en modo invitado valida stock,
     * normaliza metadatos (como géneros) y persiste el ítem en `localStorage`.
     * @param {Object} itemData - Datos del videojuego y plataforma a agregar.
     */
    const addToCartItem = async (itemData) => {
        const {
            gamePlatformId,
            quantity = 1,
            gameId,
            title = "Juego",
            coverImage,
            stock = 999,
            platformId,
            platformName,
            unit_price = 0,
            genres = ""
        } = itemData;

        if (token && user) {
            await addToCartApi(gamePlatformId, quantity);
            await fetchCart();
        } else {
            const current = getGuestCartFromStorage();
            const existingIdx = current.items.findIndex(
                (i) => Number(i.game_platform_id) === Number(gamePlatformId)
            );

            const priceNum = Number(unit_price) || 0;

            if (existingIdx >= 0) {
                // Si ya existe en el carrito local, acumula cantidad verificando el límite de stock
                const existing = current.items[existingIdx];
                const newQty = existing.quantity + quantity;
                if (existing.stock && newQty > existing.stock) {
                    throw new Error(`Stock insuficiente. Stock disponible: ${existing.stock}`);
                }
                existing.quantity = newQty;
                existing.subtotal = existing.quantity * existing.unit_price;
            } else {
                if (stock && quantity > stock) {
                    throw new Error(`Stock insuficiente. Stock disponible: ${stock}`);
                }
                // Convierte los géneros a una cadena legible sin importar si vienen como string o arreglo
                const formattedGenres = typeof genres === "string" 
                    ? genres 
                    : Array.isArray(genres) 
                        ? genres.map(g => (typeof g === "object" ? g.name : g)).join(", ") 
                        : "";

                current.items.push({
                    id: `guest_${gamePlatformId}`,
                    game_platform_id: gamePlatformId,
                    gameId,
                    title,
                    coverImage,
                    stock,
                    platformId,
                    platformName,
                    quantity,
                    unit_price: priceNum,
                    genres: formattedGenres,
                    subtotal: quantity * priceNum
                });
            }

            const saved = saveGuestCartToStorage(current);
            setCart(saved);
        }
    };

    /**
     * Actualiza la cantidad de un ítem existente en el carrito validando mínimo (1) y stock disponible.
     * @param {number|string} itemId - ID del ítem o `game_platform_id` en modo invitado.
     * @param {number} quantity - Nueva cantidad deseada.
     */
    const updateCartItemQty = async (itemId, quantity) => {
        if (quantity < 1) return;

        if (token && user) {
            await updateCartItemApi(itemId, quantity);
            await fetchCart();
        } else {
            const current = getGuestCartFromStorage();
            const item = current.items.find(
                (i) => i.id === itemId || String(i.game_platform_id) === String(itemId)
            );
            if (!item) {
                throw new Error("Item no encontrado en el carrito");
            }
            if (item.stock && quantity > item.stock) {
                throw new Error(`Stock insuficiente. Stock disponible: ${item.stock}`);
            }
            item.quantity = quantity;
            item.subtotal = item.quantity * item.unit_price;

            const saved = saveGuestCartToStorage(current);
            setCart(saved);
        }
    };

    /**
     * Elimina un ítem específico del carrito (en backend si está autenticado o en `localStorage` si es invitado).
     * @param {number|string} itemId - ID del ítem a eliminar.
     */
    const deleteCartItemById = async (itemId) => {
        if (token && user) {
            await deleteCartItemApi(itemId);
            await fetchCart();
        } else {
            const current = getGuestCartFromStorage();
            current.items = current.items.filter(
                (i) => i.id !== itemId && String(i.game_platform_id) !== String(itemId)
            );
            const saved = saveGuestCartToStorage(current);
            setCart(saved);
        }
    };

    /**
     * Limpia el estado local del carrito y el almacenamiento de invitado;
     * si hay sesión activa, vuelve a sincronizar con el backend.
     */
    const clearCart = async () => {
        localStorage.removeItem(GUEST_CART_STORAGE_KEY);
        setCart({ items: [], total: 0 });
        if (token && user) {
            await fetchCart();
        }
    };

    // Total acumulado de unidades en el carrito (usado en indicadores como el badge del Navbar)
    const totalQuantity = (cart.items || []).reduce(
        (sum, item) => sum + (item.quantity || 1),
        0
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                isLoading,
                isSyncing,
                addToCartItem,
                updateCartItemQty,
                deleteCartItemById,
                clearCart,
                loadCart: fetchCart,
                totalQuantity
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

/**
 * Hook personalizado para consumir el contexto del carrito de compras.
 * Lanza un error si se utiliza fuera de un `CartProvider`.
 */
export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart debe ser usado dentro de un CartProvider");
    }
    return context;
};
