require("dotenv").config();

const express = require("express");
const cors = require("cors");

// Importar las rutas
const adminRoutes = require("./routes/admin");
const usuariosRoutes = require("./routes/usuarios");
const perfilesRoutes = require("./routes/perfiles");
const socialRoutes = require("./routes/social");
const mensajesRoutes = require("./routes/mensajes");
const seguridadRoutes = require("./routes/seguridad");
const serviciosRoutes = require("./routes/servicios");
const planesRoutes = require("./routes/planes");
const comprasRoutes = require("./routes/compras");
const authRoutes = require("./routes/auth");
const notificacionesRoutes = require("./routes/notificaciones");
const eventoRouter = require("./routes/eventos");
const tokensRoutes = require("./routes/tokens");
const interesesRoutes = require("./routes/intereses");
const preferenciasRoutes = require("./routes/preferencias");
const ciegasRoutes = require("./routes/ciegas");
const minimapaRoutes = require("./routes/minimapa");
const suscripcionesRoutes = require("./routes/suscripciones");
const pagosSuscripcionRoutes = require("./routes/pagosSuscripcion");
const privacidadRoutes = require("./routes/privacidad");
const fotografiasRoutes = require("./routes/fotografias");



const cookieParser = require("cookie-parser");



const app = express();
const PORT = 2000;

// Configurar CORS para permitir la comunicación con el frontend
app.use(cors({origin: process.env.FRONTEND_URL, credentials: true}));

// Middleware para recibir JSON
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);



// Registrar las rutas
app.use("/api/admin", adminRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/perfiles", perfilesRoutes);
app.use("/api/social", socialRoutes);
app.use("/api/mensajes", mensajesRoutes);
app.use("/api/seguridad", seguridadRoutes);
app.use("/api/servicios", serviciosRoutes);
app.use("/api/compras", comprasRoutes);
app.use("/api/notificaciones", notificacionesRoutes);
app.use("/api/eventos",eventoRouter);
app.use("/api/planes", planesRoutes);
app.use("/api/tokens", tokensRoutes);
app.use("/api/intereses", interesesRoutes);
app.use("/api/preferencias", preferenciasRoutes);
app.use("/api/ciegas", ciegasRoutes);
app.use("/api/minimapa", minimapaRoutes);
app.use("/api/suscripciones", suscripcionesRoutes);
app.use("/api/suscripciones", pagosSuscripcionRoutes);
app.use("/api/privacidad", privacidadRoutes);
app.use("/api/fotografias", fotografiasRoutes);





// Ruta principal
app.get("/", (req, res) => {
    res.send("Backend de NebriTinder funcionando");
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
