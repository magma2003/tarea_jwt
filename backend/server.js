const express = require("express");
const cors = require("cors");
require("dotenv").config();

const logger = require("./middlewares/logger");
const verificarCredencial = require("./middlewares/verificarCredencial");
const { loginUsuario } = require("./controllers/usuariosController");

const usuariosRoutes = require("./routes/usuarios");

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(logger); // Logger centralizado

//ruta raiz
app.get('/', (req, res) => {
  res.send('Servidor JWT funcionando ✅');
});

// Rutas
app.use("/usuarios", usuariosRoutes);
app.post("/login", verificarCredencial, loginUsuario);

// Manejo global de errores
app.use((err, req, res, next) => {
  console.error("ERROR GLOBAL:", err);
  res.status(err.status || 500).json({ error: err.message || "Error interno del servidor" });
});

// Inicio del servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🔥 Servidor encendido en http://localhost:${PORT}`));
