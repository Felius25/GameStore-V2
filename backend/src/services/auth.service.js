/**
 * Servicio de autenticación.
 * Implementa las reglas de negocio para registro local con hashing bcrypt,
 * login con emisión de JWT, autenticación federada con Google OAuth2 y consulta de perfil.
 */
const bcrypt = require("bcrypt");

const userRepository =
require("../repositories/user.repository");

const jwt = require("jsonwebtoken");

// Expresión regular básica para validar el formato de correos electrónicos
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Valida los datos de registro, comprueba que el correo no esté en uso,
 * hashea la contraseña con bcrypt y persiste el nuevo usuario.
 * @returns {Promise<number>} ID del usuario creado.
 */
const register = async (
    username,
    email,
    password
) => {
    // Validaciones de entrada obligatorias y longitud mínima de contraseña
    if (!username || !username.trim()) {
        throw new Error(
            "El nombre de usuario es obligatorio"
        );
    }

    if (!email || !email.trim()) {
        throw new Error(
            "El correo electrónico es obligatorio"
        );
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new Error(
            "El formato del correo electrónico no es válido (ej. usuario@dominio.com)"
        );
    }

    if (!password || password.length < 6) {
        throw new Error(
            "La contraseña debe tener mínimo 6 caracteres"
        );
    }

    // Verifica unicidad del correo antes de crear el registro
    const existingUser =
    await userRepository.findByEmail(email.trim());

    if (existingUser) {

        throw new Error(
            "El correo ya está registrado"
        );
    }


    const passwordHash =
    await bcrypt.hash(password, 10);

    const userId =
    await userRepository.createUser(
        username.trim(),
        email.trim(),
        passwordHash
    );

    return userId;
};

/**
 * Autentica un usuario mediante correo y contraseña.
 * Verifica el hash almacenado y firma un JWT con validez de 2 horas.
 * @returns {Promise<{token: string, user: Object}>} Token de sesión y perfil básico.
 */
const login = async (
    email,
    password
) => {
    if (!email || !email.trim()) {
        throw new Error(
            "Ingresa tu correo electrónico"
        );
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new Error(
            "El formato del correo electrónico no es válido"
        );
    }

    if (!password) {
        throw new Error(
            "Ingresa tu contraseña"
        );
    }

    const user =
    await userRepository.findByEmail(email.trim());

    if (!user) {

        throw new Error(
            "Credenciales incorrectas"
        );
    }

    const validPassword =
    await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!validPassword) {

        throw new Error(
            "Credenciales incorrectas"
        );
    }

    // Firma del token de sesión con el ID y rol del usuario
    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "2h"
        }
    );

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        }
    };
};

// Cliente oficial de Google OAuth2 configurado con las credenciales de la aplicación
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
);

/**
 * Autentica o registra un usuario mediante Google OAuth2.
 * Flujo:
 * 1. Si recibe un `code`, lo intercambia por un `id_token`; si no, usa `credential` directamente.
 * 2. Verifica la firma y audiencia del ID token con Google.
 * 3. Busca al usuario por proveedor; si no existe, vincula una cuenta local con el mismo correo
 *    o crea un nuevo usuario social con un nombre de usuario único.
 * 4. Emite el JWT propio de GameStore.
 */
const loginWithGoogle = async ({ credential, code, redirectUri }) => {
    let idToken = credential;

    // Intercambio de authorization code por tokens (flujo OAuth redirect/popup)
    if (code) {
        const { tokens } = await googleClient.getToken({
            code,
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
            redirect_uri: redirectUri
        });
        idToken = tokens.id_token;
    }

    if (!idToken) {
        throw new Error("Token o código de autorización de Google no proporcionado");
    }

    // Validación criptográfica del ID token frente al Client ID configurado
    const ticket = await googleClient.verifyIdToken({
        idToken: idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
        throw new Error("No se pudo obtener información del usuario de Google");
    }

    const { sub: googleId, email, name, picture } = payload;

    // Busca primero una cuenta ya vinculada a este Google ID
    let user = await userRepository.findByProvider("GOOGLE", googleId);

    if (!user) {
        const existingUserByEmail = await userRepository.findByEmail(email);

        if (existingUserByEmail) {
            // Si ya existe una cuenta local con ese correo, vincula el proveedor Google
            await userRepository.linkSocialProvider(existingUserByEmail.id, "GOOGLE", googleId, picture);
            user = await userRepository.findById(existingUserByEmail.id);
        } else {
            // Crea una cuenta nueva generando un username único con sufijo numérico aleatorio
            const baseUsername = (name ? name.replace(/\s+/g, "_") : email.split("@")[0]).slice(0, 40);
            const finalUsername = `${baseUsername}_${Math.floor(1000 + Math.random() * 9000)}`;

            const newUserId = await userRepository.createSocialUser({
                username: finalUsername,
                email,
                provider: "GOOGLE",
                providerId: googleId,
                avatarUrl: picture
            });

            user = await userRepository.findById(newUserId);
        }
    }

    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "2h"
        }
    );

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            avatar_url: user.avatar_url
        }
    };
};

/**
 * Obtiene los datos de perfil de un usuario por su identificador.
 * @param {number} userId - ID del usuario autenticado.
 */
const getProfile = async (
    userId
) => {

    return await userRepository.findById(
        userId
    );
};

module.exports = {
    register,
    login,
    loginWithGoogle,
    getProfile
};