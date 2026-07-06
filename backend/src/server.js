const app = require("./app");

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
    console.log(
        `Servidor ejecutándose en puerto ${PORT}`
    );
});