const express = require("express");
const cors = require("cors");
require('dotenv').config();

const authRoutes = require("./routes/auth.routes");
const gameRoutes = require("./routes/game.routes");
const cartRoutes = require("./routes/cart.routes");
const purchaseRoutes = require("./routes/purchase.routes");
const adminRoutes = require("./routes/admin.routes");
const forgotPasswordRoutes = require("./routes/forgotPassword.routes")
const paymentRoutes = require("./routes/payment.routes")

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/admin", adminRoutes);
app.use("/uploads", express.static("uploads") );
app.use('/api', forgotPasswordRoutes); 
app.use('/api/payments', paymentRoutes)


module.exports = app;