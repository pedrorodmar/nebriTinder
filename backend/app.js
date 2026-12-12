require("dotenv").config();

const express = require("express");

// Importar las rutas
const usuariosRoutes = require("./routes/usuarios");
const perfilesRoutes = require("./routes/perfiles");
const socialRoutes = require("./routes/social");
const mensajesRoutes = require("./routes/mensajes");
const seguridadRoutes = require("./routes/seguridad");
const serviciosRoutes = require("./routes/servicios");
const comprasRoutes = require("./routes/compras");
const authRoutes = require("./routes/auth");
<<<<<<< HEAD
const notificacionesRoutes = require("./routes/notificaciones");
const eventoRouter = require("./routes/eventos");
const tokensRoutes = require("./routes/tokens");

=======
const notificacionesRoutes = require("./routes/notificaciones")
const interesesRoutes = require("./routes/intereses");
const preferenciasRoutes = require("./routes/preferencias");
>>>>>>> origin/main
const cookieParser = require("cookie-parser");



const app = express();
const PORT = 2000;

// Middleware para recibir JSON
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);

// Registrar las rutas
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/perfiles", perfilesRoutes);
app.use("/api/social", socialRoutes);
app.use("/api/mensajes", mensajesRoutes);
app.use("/api/seguridad", seguridadRoutes);
app.use("/api/servicios", serviciosRoutes);
app.use("/api/compras", comprasRoutes);
app.use("/api/notificaciones", notificacionesRoutes);
app.use("/api/eventos",eventoRouter)
app.use("/api/tokens", tokensRoutes);
app.use("/api/intereses", interesesRoutes);
app.use("/api/preferencias", preferenciasRoutes);


// Ruta principal
app.get("/", (req, res) => {
    res.send("Backend de NebriTinder funcionando");
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
