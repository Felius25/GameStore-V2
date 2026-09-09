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
    getProfile
};