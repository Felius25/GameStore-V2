import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import {
    getCart as getCartApi,
    addToCart as addToCartApi,
    updateCartItem as updateCartItemApi,
    deleteCartItem as deleteCartItemApi
} from "../api/cart.api";

const CartContext = createContext();

const GUEST_CART_STORAGE_KEY = "gamestore_guest_cart";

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

export const CartProvider = ({ children }) => {
    const { token, user } = useAuth();
    const [cart, setCart] = useState({ items: [], total: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);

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

    // Sincronizar carrito de invitado al iniciar sesión o cargar según corresponda
    useEffect(() => {
        let isMounted = true;

        const initializeCart = async () => {
            setIsLoading(true);
            if (token && user) {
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

        return () => {
            isMounted = false;
        };
    }, [token, user?.id, fetchCart]);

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

    const clearCart = async () => {
        localStorage.removeItem(GUEST_CART_STORAGE_KEY);
        setCart({ items: [], total: 0 });
        if (token && user) {
            await fetchCart();
        }
    };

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

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart debe ser usado dentro de un CartProvider");
    }
    return context;
};
