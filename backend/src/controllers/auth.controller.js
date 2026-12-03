/**
 * Controlador de autenticación.
 * Expone los handlers HTTP para registro local, inicio de sesión tradicional,
 * autenticación social con Google OAuth y consulta del perfil autenticado.
 */
const authService =
require("../services/auth.service");

/**
 * Registra un nuevo usuario con credenciales locales (username, email y password).
 * Responde con 201 y el `userId` creado o 400 si falla alguna validación.
 */
const register = async (
    req,
    res
) => {

    try {

        const {
            username,
            email,
            password
        } = req.body;

        const userId =
        await authService.register(
            username,
            email,
            password
        );

        res.status(201).json({
            message:
            "Usuario registrado correctamente",
            userId
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }
};

/**
 * Autentica un usuario mediante correo y contraseña.
 * Devuelve el token JWT y los datos básicos del usuario.
 */
const login = async (
    req,
    res
) => {

    try {

        const {
            email,
            password
        } = req.body;

        const result =
        await authService.login(
            email,
            password
        );

        res.status(200).json(result);

    } catch (error) {

        res.status(401).json({
            message: error.message
        });

    }
};

/**
 * Autentica o registra un usuario mediante Google OAuth.
 * Acepta tanto un ID token directo (`credential`) como un flujo de código de autorización (`code` + `redirectUri`).
 */
const googleAuth = async (req, res) => {
    try {
        console.log("--> [BACKEND] Petición /api/auth/google recibida");
        const { credential, code, redirectUri } = req.body;
        const result = await authService.loginWithGoogle({ credential, code, redirectUri });
        console.log("--> [BACKEND] Google Auth exitoso para:", result.user?.email);
        res.status(200).json(result);
    } catch (error) {
        console.error("--> [BACKEND] Error en Google Auth:", error.message);
        res.status(400).json({
            message: error.message || "Error al autenticar con Google"
        });
    }
};

/**
 * Obtiene el perfil del usuario actualmente autenticado usando el ID inyectado por el middleware JWT (`req.user.id`).
 */
const getProfile = async (
    req,
    res
) => {

    try {

        const user =
        await authService.getProfile(
            req.user.id
        );

        res.status(200).json(user);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};

module.exports = {
    register,
    login,
    googleAuth,
    getProfile
};