const bcrypt = require("bcrypt");

const userRepository =
require("../repositories/user.repository");

const jwt = require("jsonwebtoken");

const register = async (
    username,
    email,
    password
) => {

    const existingUser =
    await userRepository.findByEmail(email);

    if (existingUser) {

        throw new Error(
            "El correo ya está registrado"
        );
    }

    if (password.length < 6) {
        throw new Error(
            "La contraseña debe tener minimo 6 caracteres"
        );
    }


    const passwordHash =
    await bcrypt.hash(password, 10);

    const userId =
    await userRepository.createUser(
        username,
        email,
        passwordHash
    );

    return userId;
};

const login = async (
    email,
    password
) => {

    const user =
    await userRepository.findByEmail(email);

    if (!email) {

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