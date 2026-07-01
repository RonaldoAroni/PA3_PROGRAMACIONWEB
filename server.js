const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const conectarDB = require("./config/db");
const productoRoutes = require("./routes/productoRoutes");

const app = express();

conectarDB();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.use("/api/productos", productoRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});