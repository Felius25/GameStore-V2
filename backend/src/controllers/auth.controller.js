const authService =
require("../services/auth.service");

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
    getProfile
};