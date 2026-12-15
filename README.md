<div align="center">

# 💜 NebriTinder

### Conecta de verdad. A tu ritmo, con tus reglas.

**Una forma diferente de conocer personas.**

Aplicación web de citas centrada en la afinidad, la privacidad, las conexiones auténticas y las experiencias compartidas.

![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-8B5CF6?style=for-the-badge)
![Proyecto](https://img.shields.io/badge/Proyecto-2%C2%BA%20DAW-17132D?style=for-the-badge)
![Equipo](https://img.shields.io/badge/Equipo-LDBack-7C3AED?style=for-the-badge)

[Proyecto](#-sobre-el-proyecto) · [Funcionalidades](#-funcionalidades) · [Modelo de negocio](#-modelo-de-negocio) · [Instalación](#-instalación-y-configuración) · [API](#-api-rest) · [Equipo](#-equipo)

</div>

---

## 🌌 Sobre el proyecto

**NebriTinder** nace como un proyecto académico de segundo curso de Desarrollo de Aplicaciones Web (DAW), desarrollado por el equipo **LDBack**.

Nuestro objetivo es construir una alternativa a las aplicaciones de citas tradicionales, ofreciendo un entorno en el que las personas puedan conocerse a través de sus intereses, gustos y afinidades, sin que la apariencia física sea el único factor decisivo.

El proyecto combina una experiencia de descubrimiento de perfiles con funcionalidades orientadas a proteger la privacidad, fomentar conversaciones auténticas y proporcionar al usuario un mayor control sobre su visibilidad y los servicios que utiliza.

> Queremos cambiar la forma de conectar, no simplemente crear otra aplicación de citas.

### Estado actual · 15/12/2026

El proyecto cuenta con una API REST modular, persistencia mediante Sequelize y MySQL en gran parte de los módulos, y un frontend React en fase inicial de construcción. El backend incluye los principales flujos sociales, funciones de proximidad, conexión a ciegas, administración y eventos. La integración completa con las pantallas, la migración de los módulos que aún usan datos en memoria y la puesta en producción siguen pendientes.

## ✨ Funcionalidades

El estado siguiente describe los archivos del ZIP actual. «Backend implementado» indica que existe código para el módulo, no que todos sus flujos hayan superado pruebas de extremo a extremo.

| Módulo | Funcionalidad | Estado |
| :--- | :--- | :--- |
| 👤 **Usuarios y autenticación** | Registro, consulta y modificación de cuentas; inicio y cierre de sesión; identificación mediante JWT en cookie. | Backend implementado |
| 📝 **Perfiles e intereses** | CRUD de perfiles, catálogo y asociación de intereses, preferencias de búsqueda. | Backend implementado; interfaz y gestión de fotografías por completar |
| 💜 **Descubrimiento** | Recomendaciones por preferencias, exclusión de perfiles no elegibles, filtros avanzados sujetos al plan. | Backend implementado |
| 🤝 **Likes y matches** | Likes, dislikes, retirada de likes, coincidencia mutua, consulta y eliminación de matches, consumo diario. | Backend implementado; requiere actualizar el SQL de instalación |
| 💬 **Mensajería** | Envío, consulta de mensajes por match y marcado como leído. | Backend implementado |
| 🎭 **Conexión a ciegas** | Cola de espera, preguntas, respuestas, límites de sesiones, revelación consentida y generación de match. | Backend implementado |
| 🗺️ **Minimapa** | Acceso por suscripción o servicio vigente, consentimiento, zonas aproximadas y presencia temporal. | Backend implementado; mapa visual pendiente |
| 🕶️ **Modo discreto** | Exclusión del descubrimiento normal y del minimapa mediante configuración de privacidad. Incluido exclusivamente en la suscripción Premium. | Parcial; pendiente restringir el acceso por plan y gestionar usuarios autorizados individualmente |
| 🔥 **Hot Hour** | Activación vigente de `HOT_BOOST`, prioridad en recomendaciones y ampliación del límite diario de likes. | Backend implementado |
| 🛡️ **Bloqueo y denuncia** | Rutas para bloquear, desbloquear y denunciar; consultas y moderación sobre MySQL en otros módulos. | Parcial; los endpoints de seguridad aún usan datos en memoria |
| 💎 **Planes y servicios** | Resolución del plan vigente, consumo de prestaciones, validación de activaciones y gestión administrativa. | Parcial; catálogo y solicitudes de compra públicas aún en memoria, cobro real pendiente |
| 🎟️ **Eventos y entradas** | Consulta y creación de eventos, participación, entrada/salida, tickets digitales y códigos QR firmados. | Backend implementado; revisión de rutas e integración visual pendientes |
| 🎁 **Tokens promocionales** | Creación y canje de códigos promocionales asociados a eventos. | Backend implementado |
| 🔔 **Notificaciones** | Consulta y marcado como leído de notificaciones del usuario. | Backend implementado; panel del frontend aún sin conexión |
| ⚙️ **Administración** | Estadísticas, usuarios, denuncias, contenido, matches, sesiones, catálogos, compras, suscripciones y verificaciones. | API implementada; panel, auditoría y validación integral pendientes |

### ¿Qué nos diferencia?

- **Conexión a ciegas:** las personas pueden conocerse respondiendo preguntas antes de revelar su identidad, con decisión mutua. La cola de espera actual está en memoria y tiene un tiempo máximo de cinco minutos; las sesiones y respuestas se gestionan en MySQL.
- **Minimapa seguro:** no se publican coordenadas exactas de cada usuario. Se trabaja con zonas predefinidas y presencia de hasta cinco minutos, renovable mientras se usa la función y se mantienen los permisos. El acceso depende de la autenticación, del consentimiento, de la visibilidad y de la vigencia del plan o servicio. Las rutas de salida del mapa y de cierre de sesión incluyen la retirada de la presencia; el modo discreto impide aparecer en él.
- **Modo discreto:** prestación exclusiva de Premium entre los planes de suscripción. Busca permitir que el usuario decida quién puede descubrirlo. El código actual excluye los perfiles en modo discreto de las recomendaciones generales; el ZIP no contiene una lista de personas autorizadas individualmente.
- **Hot Hour:** permite destacar perfiles con una activación vigente. La regla funcional duplica el límite diario de Gratis y Plus durante Hot Hour; Premium tiene likes ilimitados en todo momento, con o sin Hot Hour. La diferencia respecto al código y al SQL del ZIP se detalla en el modelo de negocio.
- **Experiencias presenciales:** eventos, entradas digitales, QR y promociones acercan las conexiones a conciertos, festivales y otros espacios de ocio.

## 💎 Modelo de negocio

La base de datos contiene tres planes y servicios adicionales. El backend consulta la suscripción vigente del usuario y, si no existe, aplica el plan `Gratis`. Los precios y prestaciones base corresponden a los datos iniciales de [`database/nebritinder.sql`](database/nebritinder.sql), salvo dos reglas funcionales confirmadas por el equipo y pendientes de alinear con el ZIP: Premium tiene likes ilimitados en todo momento, con o sin Hot Hour, y el modo discreto deja de estar incluido en Plus para reservarlo a Premium entre los planes de suscripción.

### Planes

| Plan | Precio mensual | Likes/día | Likes en Hot Hour | Sesiones a ciegas/mes | Minimapa | Modo discreto | Filtros avanzados | Prioridad |
| :--- | ---: | ---: | :---: | ---: | :---: | :---: | :---: | :---: |
| Gratis | 0,00 € | 20 | 40 | 1 | No | No | No | No |
| Plus | 12,99 € | 80 | 160 | 3 | Sí | No | Sí | No |
| Premium | 23,99 € | Ilimitados | Ilimitados | 8 | Sí | Sí | Sí | Sí |

### Servicios adicionales en MySQL

| Código | Servicio | Precio | Duración / créditos |
| :--- | :--- | ---: | :--- |
| `HOT_BOOST` | Impulso HOT HOUR | 4,99 € | 1 hora |
| `CIEGAS_EXTRA` | Sesión a ciegas extra | 2,99 € | 1 crédito |
| `MAPA_24H` | Minimapa 24 horas | 3,99 € | 24 horas |

**Hot Hour:** durante una activación vigente de `HOT_BOOST`, Gratis amplía su límite diario a 40 likes y Plus a 160. Premium mantiene sus likes ilimitados, sin necesidad de activar Hot Hour; la activación sí aporta prioridad en las recomendaciones.

> [!IMPORTANT]
> La versión del ZIP todavía no refleja completamente esta regla: `backend/controllers/socialController.js` duplica los límites finitos y solo considera ilimitado un plan con `likes_diarios = NULL`. El volcado SQL declara esa columna `NOT NULL` y asigna 200 a Premium. Con ese volcado sin modificar, Premium tendría 200 likes diarios (400 durante Hot Hour), en contra de la regla funcional. Para alinear la instalación con el comportamiento deseado, se debe permitir `NULL` en `plan.likes_diarios` tanto en MySQL como en el modelo Sequelize, asignar `NULL` a Premium y verificar ambos casos. El controlador social ya contempla el límite nulo.

> [!IMPORTANT]
> El modo discreto deja de estar incluido en Plus por decisión del equipo. El ZIP todavía lo incluye en los datos iniciales de ese plan. Queda pendiente actualizar el catálogo de planes, las comprobaciones de acceso del backend y la interfaz, y verificar que Plus no permita activarlo por su suscripción mientras que Premium sí. Los controles básicos de privacidad y seguridad siguen siendo independientes del modo discreto.

### Catálogo provisional de la API

Los endpoints públicos `/api/servicios` y `/api/compras` todavía utilizan los datos en memoria de `backend/data/`. El catálogo de `backend/data/servicios.js` contiene:

| Servicio | Precio |
| :--- | ---: |
| Modo Discreto | 2,99 € |
| Conexión a ciegas | 3,99 € |
| Minimapa | 2,49 € |

> [!NOTE]
> Ambos catálogos existen en el ZIP y no son equivalentes. Las comprobaciones de planes y activaciones de los módulos premium consultan MySQL, mientras que las rutas públicas de catálogo y compra aún utilizan datos en memoria. No hay una pasarela de pago real integrada. La retirada del modo discreto de Plus afecta a la suscripción; la posible venta de este servicio por separado, presente en el catálogo provisional en memoria, queda pendiente de confirmar.

## 🛠️ Tecnologías

<div align="center">

**Frontend**

![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

**Backend y base de datos**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-20232A?style=for-the-badge&logo=express&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6-52B0E7?style=for-the-badge&logo=sequelize&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-17132D?style=for-the-badge&logo=jsonwebtokens)

**Herramientas**

![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=black)
![VS Code](https://img.shields.io/badge/VS%20Code-007ACC?style=for-the-badge)

</div>

| Componente | Tecnología / dependencia declarada |
| :--- | :--- |
| Interfaz | React `^19.3.1`, Vite `^8.4.1`, JSX y CSS |
| API REST | Node.js, Express `^5.3.0` |
| Persistencia | Sequelize `^6.37.8`, mysql2 `^3.24.6`, MySQL |
| Autenticación | jsonwebtoken, bcryptjs/bcrypt, cookie-parser |
| Configuración | dotenv |
| Entradas QR | qrcode y módulo crypto de Node.js |
| Dependencias | pnpm `12.23.0` (versión declarada en los manifiestos) |
| Pruebas | REST Client de VS Code, scripts JavaScript y consultas SQL |

Las versiones exactas de resolución se recogen en los respectivos `pnpm-lock.yaml`. Se recomienda una versión moderna de Node.js compatible con Vite y pnpm; Node 12 no es adecuado para este stack.

## 🏗️ Arquitectura

El repositorio separa la presentación, las operaciones de negocio y la persistencia de datos. El frontend no debe acceder directamente a MySQL.

```mermaid
flowchart LR
    A[Frontend React / Vite] -.->|HTTP / JSON - integración pendiente| B[API REST Express]
    R[REST Client / pruebas HTTP] --> B
    B --> C[Rutas y middlewares]
    C --> D[Controladores]
    D --> E[Queries y modelos Sequelize]
    E <--> F[(MySQL)]
    D --> G[Datos en memoria - módulos pendientes de migración]
    style A fill:#DDD6FE,stroke:#7C3AED,color:#251445
    style B fill:#EDE9FE,stroke:#7C3AED,color:#251445
    style F fill:#FCE7F3,stroke:#BE185D,color:#50102F
```

La aplicación utiliza rutas por módulo, controladores para las validaciones y lógica de negocio, consultas reutilizables y modelos Sequelize con asociaciones. El JWT identifica al usuario en las rutas protegidas y las consultas de administración requieren además el rol correspondiente.

### 📂 Estructura real del repositorio

```text
nebriTinder/
├── frontend/
│   ├── index.html
│   ├── src/
│   │   ├── components/layout/    # Header y sus estilos
│   │   ├── pages/                # Inicio.jsx
│   │   ├── styles/               # Variables y estilos globales
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── pnpm-lock.yaml
├── backend/
│   ├── app.js                    # Punto de entrada de Express
│   ├── config/                   # Conexión a MySQL
│   ├── controllers/              # Lógica de los endpoints
│   ├── routes/                   # Rutas organizadas por módulos
│   ├── middlewares/              # JWT y rol administrador
│   ├── models/                   # Modelos y relaciones Sequelize
│   ├── queries/                  # Consultas agrupadas por dominio
│   ├── data/                     # Datos en memoria de la fase inicial
│   ├── utils/                    # QR, bloqueos, notificaciones, etc.
│   ├── pruebas/                  # Peticiones HTTP y scripts de prueba
│   ├── pruebasBD/                # Comprobación de MySQL y usuarios
│   ├── pruebas.http
│   ├── package.json
│   └── pnpm-lock.yaml
├── database/
│   ├── nebritinder.sql           # Volcado de desarrollo con datos demo
│   ├── queries.sql               # Consultas SQL de apoyo
│   ├── schema.sql                # Actualmente vacío
│   └── inserts.sql               # Actualmente vacío
├── .gitignore
├── .gitattributes
├── package.json
└── README.md
```

### 🗄️ Base de datos

El volcado contiene 29 tablas relacionadas. El backend define 30 modelos Sequelize, incluida la incorporación de `ConsumoLikeDiario`, que aún no figura en el volcado. Se trabaja con entidades de usuarios, perfiles, intereses, preferencias, privacidad, interacciones, matches, mensajes, planes, suscripciones, servicios, compras, activaciones, sesiones a ciegas, zonas, presencia, eventos, participaciones, tokens, notificaciones, denuncias y verificaciones.

Los tickets se construyen a partir de las participaciones en eventos; no existe una tabla independiente `ticket` en el volcado actual.

## ⚙️ Instalación y configuración

### 1. Requisitos previos

- Git y Visual Studio Code (recomendado).
- Node.js moderno y compatible con las dependencias de ambos proyectos.
- pnpm compatible con los manifiestos del repositorio.
- MySQL Server, preferiblemente MySQL 8 para el esquema disponible, y un cliente como MySQL Workbench.
- Extensión REST Client de VS Code (opcional, para las pruebas de la API).

### 2. Clonar el repositorio

```bash
git clone https://github.com/pedrorodmar/nebriTinder.git
cd nebriTinder
code .
```

### 3. Instalar las dependencias

Desde la raíz del proyecto:

```bash
cd backend
pnpm install
cd ../frontend
pnpm install
cd ..
```

No se deben versionar las carpetas `node_modules/` ni las dependencias instaladas.

### 4. Preparar MySQL

1. Iniciar MySQL.
2. Abrir `database/nebritinder.sql` desde MySQL Workbench u otro cliente compatible.
3. Revisar el nombre de la base de datos: el volcado crea y utiliza `nebritinder2`.
4. Ejecutar el script en una base de desarrollo limpia. Si el equipo utiliza `nebritinder`, adaptar las instrucciones `CREATE DATABASE` y `USE` en una copia del volcado y utilizar ese mismo nombre en el `.env`.
5. Completar la tabla de consumo diario indicada a continuación.

> [!WARNING]
> El volcado incluye `DROP TABLE` y reconstruye las tablas con datos de prueba. No ejecutarlo sobre una base de datos que contenga información que quieras conservar. Haz una copia de seguridad antes de cualquier reimportación. `schema.sql` e `inserts.sql` están vacíos: no son los scripts de instalación actuales.

#### Actualización necesaria para los likes diarios

El modelo `backend/models/ConsumoLikeDiario.js` requiere una tabla que no está incluida en el volcado adjunto. Tras importarlo en una base de desarrollo, selecciona esa base y ejecuta:

```sql
CREATE TABLE IF NOT EXISTS consumo_like_diario (
    id_usuario INT UNSIGNED NOT NULL,
    fecha DATE NOT NULL,
    likes_usados INT UNSIGNED NOT NULL DEFAULT 0,
    PRIMARY KEY (id_usuario, fecha),
    CONSTRAINT fk_consumo_like_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
```

Esta sentencia de compatibilidad se deriva del modelo Sequelize actual; debe incorporarse posteriormente al SQL común del equipo. No es una migración ya incluida en el repositorio.

El SQL anterior únicamente añade la tabla ausente; no modifica los planes ni las prestaciones definidas en el volcado.

### 5. Variables de entorno

Crear un archivo `backend/.env` local con estos valores de ejemplo:

```dotenv
DB_NAME=nebritinder2
DB_PASSWORD=
JWT_SECRET=SUSTITUIR_POR_UN_SECRETO_ALEATORIO
TICKET_QR_SECRET=SUSTITUIR_POR_OTRO_SECRETO_DE_AL_MENOS_32_CARACTERES
NODE_ENV=development
```

- `DB_NAME`: nombre real de la base de datos importada.
- `DB_PASSWORD`: contraseña del usuario local de MySQL; dejar vacía únicamente si el entorno local no tiene contraseña.
- `JWT_SECRET`: clave privada para firmar los tokens de autenticación.
- `TICKET_QR_SECRET`: clave privada de al menos 32 caracteres para los QR de entradas.
- `NODE_ENV`: en producción activa, entre otros aspectos, la opción `secure` de la cookie de autenticación.

La conexión actual (`backend/config/database.js`) utiliza `root`, `localhost` y el puerto predeterminado de MySQL. Si tu instalación es diferente, adapta dicho archivo. El puerto del backend está fijado en `2000` dentro de `app.js`; no se lee desde `PORT`.

Para generar un secreto local aleatorio, ejecutar este comando una vez por cada clave:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> [!IMPORTANT]
> No subir el `.env`, claves privadas, contraseñas ni datos personales reales a GitHub. El `.gitignore` excluye `.env` y permite un `.env.example` sin secretos. En producción debe usarse un usuario de base de datos con permisos limitados, no `root`.

### 6. Comprobar la conexión y arrancar

**Terminal 1 — Backend**

```bash
cd backend
node pruebasBD/comprobarDB.js
node app.js
```

El backend no declara actualmente un script `dev` ni `start`; su punto de entrada real es `app.js`.

**Terminal 2 — Frontend**

```bash
cd frontend
pnpm run dev
```

| Servicio | Dirección local |
| :--- | :--- |
| Frontend | `http://localhost:5173` (puerto habitual de Vite; consultar terminal) |
| Backend | `http://localhost:2000` |
| API REST | `http://localhost:2000/api` |
| MySQL | `localhost:3306` (por defecto) |

Al abrir [http://localhost:2000](http://localhost:2000) debe aparecer `Backend de NebriTinder funcionando`. Esto comprueba Express, no todos los endpoints ni la conexión a MySQL. La pantalla inicial de React puede arrancar independientemente; su conexión con la API (incluidos proxy/CORS y credenciales) aún está pendiente.

Para compilar el frontend: `pnpm run build` desde `frontend/`. Para previsualizar la compilación: `pnpm run preview`.

## 🔌 API REST

URL base de desarrollo: `http://localhost:2000/api`. No se utiliza el prefijo `/api/v1` en el código actual.

| Módulo | Prefijo | Ejemplos de rutas registradas |
| :--- | :--- | :--- |
| Autenticación | `/api/auth` | `POST /login`, `GET /me`, `POST /logout` |
| Usuarios | `/api/usuarios` | `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id` |
| Perfiles | `/api/perfiles` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` |
| Intereses | `/api/intereses` | `GET /`, `GET /perfil/:id_perfil`, `POST /` |
| Preferencias | `/api/preferencias` | `GET /`, `POST /`, `PUT /`, `DELETE /` |
| Social | `/api/social` | `GET /recomendaciones`, `POST /likes`, `POST /dislikes`, `GET /matches/:id_usuario` |
| Límites y Hot Hour | `/api/social` | `GET /likes/limite`, `GET /hot-hour` |
| Mensajes | `/api/mensajes` | `POST /`, `GET /:id_match`, `PUT /:id_mensaje/leer` |
| Seguridad | `/api/seguridad` | `POST /bloqueos`, `DELETE /bloqueos/:id_bloqueador/:id_bloqueado`, `POST /denuncias` |
| Conexión a ciegas | `/api/ciegas` | `GET /preguntas`, `GET /limite`, `POST /sesiones`, `GET /sesion/activa`, `PUT /sesiones/:id_sesion/revelar` |
| Minimapa | `/api/minimapa` | `GET /acceso`, `GET /zonas`, `PUT /configuracion`, `PUT /presencia`, `GET /usuarios`, `DELETE /presencia` |
| Servicios | `/api/servicios` | `GET /`, `GET /:id` |
| Compras | `/api/compras` | `POST /`, `GET /usuario/:id_usuario` |
| Eventos | `/api/eventos` | `GET /`, `POST /`, `POST /:id/participar`, `POST /:id/checkin`, `POST /:id/checkout` |
| Tickets | `/api/eventos` | `GET /mis-tickets`, `GET /:id/ticket`, `GET /:id/ticket/qr`, `POST /tickets/validar-qr` |
| Tokens | `/api/tokens` | `POST /`, `POST /canjear` |
| Notificaciones | `/api/notificaciones` | `GET /`, `PATCH /:id/leida` |
| Administración | `/api/admin` | `GET /estadisticas`, `GET /:recurso`, `PUT /usuarios/:id_usuario/suspender`, `PUT /compras/:id_compra/confirmar` |

Los ejemplos son relativos al prefijo de cada módulo. Los ficheros `backend/routes/` contienen el listado completo y los middlewares asociados. Las rutas de compras, catálogo y seguridad conservan partes del prototipo y no deben considerarse una API comercial segura.

### 🔐 Autenticación

El usuario inicia sesión mediante `POST /api/auth/login` con su email y contraseña. El backend compara el hash con bcryptjs y, si la cuenta está activa, genera un JWT HS256 de dos horas en la cookie `nebritinder_token` con `httpOnly`. Las peticiones protegidas reutilizan dicha cookie. `GET /api/auth/me` permite consultar la cuenta autenticada y `POST /api/auth/logout` retira la presencia del minimapa y elimina la cookie.

## 🧪 Pruebas

El repositorio incorpora casos manuales en formato `.http`, scripts auxiliares y comprobaciones de base de datos. Todavía no dispone de una suite automatizada de tests en los `package.json`.

| Archivo | Alcance |
| :--- | :--- |
| `backend/pruebasBD/comprobarDB.js` | Comprobación de conexión mediante Sequelize |
| `backend/pruebasBD/probarUsuarios.js` | Comprobaciones de usuarios en MySQL |
| `backend/pruebas/pruebaPedro.http` | Flujos sociales, autenticación, funciones premium y administración |
| `backend/pruebas/pruebasGundo.http` | Peticiones funcionales de backend |
| `backend/pruebas/pruebaAdmin.http` | Operaciones de administración |
| `backend/pruebas/pruebaUsuarioNormal.http` | Peticiones con usuario no administrador |
| `backend/pruebas/eventos.http` | Eventos, participación y entradas |
| `backend/pruebas/notificaciones.http` | Notificaciones |
| `backend/pruebas/tokens.http` | Tokens promocionales y canje |
| `backend/pruebas.http` | Peticiones de apoyo del desarrollo |

Para comenzar, levantar el backend y utilizar una cuenta de prueba existente o creada mediante los scripts auxiliares de `backend/pruebas/`. Revisar los IDs, credenciales demo y vigencia de las activaciones antes de enviar peticiones.

Ejemplo mínimo para REST Client (sustituir por una cuenta local de prueba y mantener habilitado el uso de cookies):

```http
@baseUrl = http://localhost:2000/api

### Iniciar sesión
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "email": "TU_EMAIL_DE_PRUEBA",
  "password": "TU_CONTRASENA_DE_PRUEBA"
}

### Identidad de la sesión
GET {{baseUrl}}/auth/me

### Consultar likes disponibles
GET {{baseUrl}}/social/likes/limite

### Consultar acceso al minimapa
GET {{baseUrl}}/minimapa/acceso

### Cerrar sesión
POST {{baseUrl}}/auth/logout
```

Se deben comprobar tanto los casos correctos como las respuestas de error: acceso sin sesión, identificadores inválidos, likes duplicados, límites agotados, activaciones caducadas, permisos de administrador, revelación mutua y validez de los tickets. La existencia de los archivos de prueba no implica que todos los casos hayan pasado en una instalación limpia.

## 🛡️ Privacidad y seguridad

La privacidad desde el diseño es uno de los requisitos principales de NebriTinder. El backend ya incorpora mecanismos como hash de contraseñas, JWT en cookie HTTP-only, comprobaciones de sesión y rol en rutas protegidas, control de consentimiento y visibilidad del minimapa, operaciones transaccionales en determinados flujos y firma de códigos QR.

La versión de desarrollo aún requiere una revisión transversal de autorización, validación de entradas, migración de bloqueo/denuncia a MySQL, configuración explícita de `SameSite`, protección CSRF, CORS/proxy, verificación de identidad, gestión de datos sensibles y políticas de retención. Los módulos que aún almacenan datos en memoria no ofrecen persistencia ni garantías equivalentes a los módulos migrados.

La presencia de estos mecanismos en el código no acredita que el prototipo esté preparado para producción ni que haya superado una auditoría de seguridad.

## 📋 Roadmap

- [x] Definición de la propuesta de valor y estructura del proyecto.
- [x] Creación del repositorio y entornos frontend/backend.
- [x] Diseño relacional, modelos Sequelize y consultas de los módulos principales.
- [x] API de usuarios, autenticación, perfiles, intereses y preferencias.
- [x] API de recomendaciones, likes, matches, mensajería y límites diarios.
- [x] API de conexión a ciegas, minimapa y Hot Hour.
- [x] API de eventos, entradas QR, tokens y notificaciones.
- [x] API de administración y gestión de catálogos.
- [ ] Consolidar el volcado SQL y los datos de prueba con los últimos modelos y reglas comerciales.
- [ ] Corregir el orden y la definición de rutas de eventos: `/:mis-participaciones` debe revisarse como ruta literal `/mis-participaciones` antes de `/:id`, evitando que capture otras consultas GET como `/mis-tickets`.
- [ ] Migrar `seguridad`, `servicios` y `compras` desde datos en memoria a MySQL y reforzar su autorización.
- [ ] Retirar el modo discreto de Plus en MySQL, backend e interfaz y verificar su inclusión exclusiva en Premium entre los planes.
- [ ] Completar modo discreto selectivo y administración de fotografías y verificaciones desde la interfaz.
- [ ] Terminar el frontend, integrar las pantallas con la API y validar temas y navegación.
- [ ] Unificar el catálogo en memoria con el de MySQL y completar el flujo de compra y suscripción.
- [ ] Completar pruebas integradas, seguridad y accesibilidad.
- [ ] Preparar el despliegue y validar el funcionamiento completo de la aplicación.

## 🤝 Metodología de trabajo

Utilizamos Git y GitHub con ramas individuales y una rama principal de integración.

| Rama | Finalidad |
| :--- | :--- |
| `main` | Versión principal compartida |
| `pedro` | Desarrollo individual de Pedro |
| `gundo` | Desarrollo individual de Gonzalo |
| `dani` | Desarrollo individual de Daniel |

Antes de integrar cambios, se recomienda actualizar las referencias de GitHub y resolver posibles conflictos en la rama propia:

```bash
git fetch origin
git merge origin/main
# Resolver conflictos si los hay y probar los cambios.
git push origin NOMBRE_DE_TU_RAMA
```

Estos comandos se ejecutan desde la rama individual y con los cambios locales guardados en commits. Sustituye `NOMBRE_DE_TU_RAMA` por tu rama. Después se abre una Pull Request hacia `main`, se revisan los cambios y se integran. Evitar los pushes forzados y no versionar dependencias ni credenciales.

### Convención de commits recomendada

| Prefijo | Uso | Ejemplo |
| :--- | :--- | :--- |
| `feat` | Nueva funcionalidad | `feat: add daily like limit` |
| `fix` | Corrección | `fix: remove presence on logout` |
| `docs` | Documentación | `docs: update README` |
| `style` | Formato sin cambio funcional | `style: format header` |
| `refactor` | Reorganización del código | `refactor: split social queries` |
| `chore` | Mantenimiento | `chore: update dependencies` |

## 📚 Archivos de referencia

| Archivo o carpeta | Contenido |
| :--- | :--- |
| [`backend/routes/`](backend/routes/) | Definición de los endpoints y sus middlewares. |
| [`backend/models/`](backend/models/) | Modelos Sequelize y asociaciones. |
| [`backend/queries/`](backend/queries/) | Consultas agrupadas por funcionalidad. |
| [`database/nebritinder.sql`](database/nebritinder.sql) | Esquema y datos de desarrollo. |
| [`database/queries.sql`](database/queries.sql) | Consultas SQL de apoyo. |
| [`backend/pruebas/`](backend/pruebas/) | Peticiones HTTP y scripts de prueba. |

## 👥 Equipo

<div align="center">

### LDBack · Tech & Development

**2.º de Desarrollo de Aplicaciones Web · Curso 2026/2027**

| Integrantes |
| :---: |
| Daniel Largo Marulanda |
| Pedro Rodríguez Martínez |
| Gonzalo Moreno Mayoral |

---

**NebriTinder · LDBack**

*Conecta de verdad. Más allá de las apariencias.*

Proyecto académico en desarrollo · 2026/2027

</div>
