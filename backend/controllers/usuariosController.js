const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { query } = require("../db");
require("dotenv").config();

// ===============================
// 1. REGISTRAR USUARIO
// ===============================
const registrarUsuario = async (req, res, next) => {
  try {
    const { email, password, rol, lenguage } = req.body;

    // Verificar si ya existe el correo
    const existe = await query("SELECT * FROM usuarios WHERE email = $1", [email]);

    if (existe.rows.length > 0) {
      return res.status(400).json({ error: "El usuario ya existe" });
    }

    // Generar hash de contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO usuarios (email, password, rol, lenguage)
      VALUES ($1, $2, $3, $4) RETURNING id, email, rol, lenguage
    `;
    const values = [email, hashedPassword, rol, lenguage];

    const result = await query(sql, values);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

// ===============================
// 2. LOGIN DE USUARIO
// ===============================
const loginUsuario = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario
    const result = await query("SELECT * FROM usuarios WHERE email = $1", [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    const usuario = result.rows[0];

    // Comparar contraseña
    const isValid = await bcrypt.compare(password, usuario.password);

    if (!isValid) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    // Generar token
    const token = jwt.sign({ email: usuario.email }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ token });
  } catch (error) {
    next(error);
  }
};

// ===============================
// 3. OBTENER USUARIO AUTENTICADO
// ===============================
const obtenerUsuario = async (req, res, next) => {
  try {
    const email = req.email; // viene desde verificarToken

    const result = await query(
      "SELECT id, email, rol, lenguage FROM usuarios WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registrarUsuario,
  loginUsuario,
  obtenerUsuario,
};
