const bcrypt = require("bcrypt");

const userRepository =
require("../repositories/user.repository");

const jwt = require("jsonwebtoken");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const register = async (
    username,
    email,
    password
) => {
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

const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
);

const loginWithGoogle = async ({ credential, code, redirectUri }) => {
    let idToken = credential;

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

    const ticket = await googleClient.verifyIdToken({
        idToken: idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
        throw new Error("No se pudo obtener información del usuario de Google");
    }

    const { sub: googleId, email, name, picture } = payload;

    let user = await userRepository.findByProvider("GOOGLE", googleId);

    if (!user) {
        const existingUserByEmail = await userRepository.findByEmail(email);

        if (existingUserByEmail) {
            await userRepository.linkSocialProvider(existingUserByEmail.id, "GOOGLE", googleId, picture);
            user = await userRepository.findById(existingUserByEmail.id);
        } else {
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