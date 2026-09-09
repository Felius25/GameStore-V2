const jwt = require("jsonwebtoken");

const authenticate = (
    req,
    res,
    next
) => {

    try {

        const authHeader =
        req.headers.authorization;

        if (!authHeader) {

            return res.status(401).json({
                message: "Debes iniciar sesión para acceder a esta funcionalidad"
            });
        }

        const token =
        authHeader.split(" ")[1];

        const decoded =
        jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Debes iniciar sesión para acceder a esta funcionalidad"
        });

    }
};

module.exports = {
    authenticate
};