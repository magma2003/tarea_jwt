const express = require("express");
const router = express.Router();

const {registrarUsuario,obtenerUsuario,} = require("../controllers/usuariosController");

const verificarCredencial = require("../middlewares/verificarCredencial");
const verificarToken = require("../middlewares/verificarToken");

// Registrar usuario
router.post("/", verificarCredencial, registrarUsuario);


// Obtener usuario autenticado
router.get("/", verificarToken, obtenerUsuario);

module.exports = router;
