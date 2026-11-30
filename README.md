gi<div align="center">

# 💜 NebriTinder

### Conecta de verdad. A tu ritmo, con tus reglas.

**Una forma diferente de conocer personas.**

Aplicación web de citas centrada en la afinidad, la privacidad y las conexiones auténticas.

![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-8B5CF6?style=for-the-badge)
![Proyecto](https://img.shields.io/badge/Proyecto-2%C2%BA%20DAW-17132D?style=for-the-badge)
![Equipo](https://img.shields.io/badge/Equipo-LDBack-7C3AED?style=for-the-badge)

[Sobre el proyecto](#-sobre-el-proyecto) · [Funcionalidades](#-funcionalidades) · [Tecnologías](#-tecnologías) · [Instalación](#-instalación-y-configuración) · [Equipo](#-equipo)

</div>

---

## 🌌 Sobre el proyecto

**NebriTinder** nace como un proyecto académico de segundo curso de Desarrollo de Aplicaciones Web (DAW), desarrollado por el equipo **LDBack**.

Nuestro objetivo es construir una alternativa a las aplicaciones de citas tradicionales, ofreciendo un entorno en el que las personas puedan conocerse a través de sus intereses, gustos y afinidades, sin que la apariencia física sea el único factor decisivo.

El proyecto combina una experiencia de descubrimiento de perfiles con funcionalidades orientadas a proteger la privacidad, fomentar conversaciones auténticas y proporcionar al usuario un mayor control sobre su visibilidad y los servicios que utiliza.

> Queremos cambiar la forma de conectar, no simplemente crear otra aplicación de citas.

## ✨ Funcionalidades

Las siguientes funcionalidades forman parte del alcance previsto del proyecto y se incorporarán progresivamente durante el desarrollo.

| Funcionalidad | Descripción |
| :--- | :--- |
| 👤 **Gestión de perfiles** | Registro, autenticación, edición del perfil, fotografías, preferencias e intereses. |
| 💜 **Likes y matches** | Descubrimiento de perfiles y creación de conexiones cuando existe interés mutuo. |
| 💬 **Mensajería** | Conversaciones privadas entre usuarios que han establecido una conexión. |
| 🎭 **Conexión a ciegas** | Conocer a otra persona mediante una conversación antes de descubrir sus fotografías, con consentimiento mutuo. |
| 🗺️ **Minimapa de proximidad** | Descubrir personas cercanas mediante zonas aproximadas, sin mostrar ubicaciones exactas ni mantener un historial de desplazamientos. |
| 🕶️ **Modo discreto** | Visibilidad selectiva del perfil: el usuario puede limitar quién lo descubre a las personas que ha aprobado previamente. |
| 🛡️ **Seguridad y privacidad** | Bloqueo, denuncia de perfiles, control de visibilidad y protección de datos personales. |
| 💎 **Suscripciones y servicios** | Plan gratuito, planes Plus y Premium y contratación puntual de funcionalidades adicionales. |
| 🎟️ **Eventos y promociones** | Propuesta de integración de conciertos, festivales y promociones mediante tokens digitales. |

## 🚀 ¿Qué nos diferencia?

NebriTinder se apoya en cuatro pilares fundamentales:

- **Autenticidad:** conocer a las personas por sus intereses y conversaciones, más allá de las fotografías.
- **Privacidad:** controlar quién puede descubrir nuestro perfil y qué información compartimos.
- **Proximidad:** facilitar nuevas conexiones en zonas cercanas sin exponer la ubicación exacta de los usuarios.
- **Flexibilidad:** permitir que cada usuario elija entre funcionalidades gratuitas, suscripciones o servicios puntuales.

### Modelo de negocio

| Modalidad | Propuesta |
| :--- | :--- |
| **Free** | Perfil, descubrimiento, likes limitados, matches, chat básico y funciones esenciales de seguridad. |
| **Plus** | Ampliación de funcionalidades, likes ilimitados, conexión a ciegas y minimapa. |
| **Premium** | Funcionalidades de Plus, modo discreto y filtros avanzados. |
| **Pago por uso** | Contratación puntual de servicios concretos sin necesidad de una suscripción mensual. |

## 🛠️ Tecnologías

Stack técnico propuesto para el desarrollo de NebriTinder. Las versiones y dependencias definitivas se reflejarán en los archivos `package.json` de cada aplicación.

<div align="center">

**Frontend**

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)

**Backend y base de datos**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-20232A?style=for-the-badge&logo=express&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-52B0E7?style=for-the-badge&logo=sequelize&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

**Herramientas de desarrollo**

![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=black)
![VS Code](https://img.shields.io/badge/VS%20Code-007ACC?style=for-the-badge)

</div>

## 🏗️ Arquitectura

El proyecto se organiza en tres capas independientes dentro de un único repositorio, separando la interfaz de usuario, la lógica del servidor y la persistencia de datos.

```mermaid
flowchart LR
    A[Frontend · React] <-->|HTTP / JSON| B[Backend · Express]
    B <-->|Sequelize| C[(MySQL)]
    style A fill:#DDD6FE,stroke:#7C3AED,color:#251445
    style B fill:#EDE9FE,stroke:#7C3AED,color:#251445
    style C fill:#FCE7F3,stroke:#BE185D,color:#50102F
```

El frontend se comunicará con el backend mediante una API REST. El backend gestionará las peticiones, validaciones, permisos y operaciones sobre la base de datos. El frontend nunca accederá directamente a MySQL.

### 📂 Estructura del repositorio

Estructura objetivo; las carpetas y archivos se completarán a medida que avance el proyecto.

```text
NebriTinder/
├── frontend/                 # Interfaz de usuario
│   ├── public/               # Recursos públicos
│   ├── src/
│   │   ├── assets/           # Imágenes, fuentes y estilos
│   │   ├── components/       # Componentes reutilizables
│   │   ├── pages/            # Pantallas de la aplicación
│   │   ├── services/         # Comunicación con la API
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── backend/                  # API REST y lógica de negocio
│   ├── config/                # Configuración de la BBDD
│   ├── controllers/           # Gestión de peticiones
│   ├── middlewares/           # Autenticación y validaciones
│   ├── models/                # Modelos y relaciones Sequelize
│   ├── routes/                # Endpoints de la API
│   ├── .env.example           # Variables de entorno de ejemplo
│   ├── app.js                 # Punto de entrada previsto
│   └── package.json
│
├── database/                 # Scripts de MySQL
│   ├── schema.sql             # Creación de tablas
│   ├── inserts.sql            # Datos ficticios de prueba
│   └── queries.sql            # Consultas de apoyo
│
├── docs/                     # Documentación del proyecto
├── .gitignore
├── .gitattributes
└── README.md
```

### Organización de la API

Se propone una API versionada bajo el prefijo `/api/v1` y dividida en módulos funcionales:

| Módulo | Responsabilidad |
| :--- | :--- |
| `auth` | Registro, inicio de sesión y autenticación. |
| `perfil` | Datos personales, preferencias, fotografías e intereses. |
| `social` | Descubrimiento de perfiles, likes y matches. |
| `mensajeria` | Conversaciones y mensajes. |
| `seguridad` | Bloqueos, denuncias y privacidad. |
| `conexionCiegas` | Sesiones de conexión a ciegas. |
| `minimapa` | Descubrimiento por proximidad aproximada. |
| `pagos` | Suscripciones y servicios contratados. |

## ⚙️ Instalación y configuración

> [!NOTE]
> El repositorio está en fase de desarrollo. Esta guía describe el entorno previsto. Los comandos de arranque, scripts SQL y variables de entorno deberán ajustarse a los archivos que finalmente se incorporen al proyecto.

### 1. Requisitos previos

- Git.
- Node.js en una versión compatible con las dependencias del proyecto.
- pnpm.
- MySQL Server.
- Un editor de código, preferiblemente Visual Studio Code.

### 2. Clonar el repositorio

Copia la URL HTTPS desde el botón **Code** del repositorio en GitHub. Sustituye `URL_DEL_REPOSITORIO` por esa dirección:

```bash
git clone URL_DEL_REPOSITORIO
cd NebriTinder
code .
```

Si ya tienes el repositorio clonado, basta con situarte en su raíz.

### 3. Instalar las dependencias

**Frontend:**

```bash
cd frontend
pnpm install
cd ..
```

**Backend:**

```bash
cd backend
pnpm install
cd ..
```

Cada aplicación mantiene su propio `package.json` y sus dependencias independientes.

### 4. Configurar la base de datos

Cuando estén disponibles los scripts SQL:

1. Iniciar MySQL Server.
2. Abrir MySQL Workbench o el cliente SQL que se utilice habitualmente.
3. Ejecutar `database/schema.sql` para crear la estructura de datos.
4. Ejecutar `database/inserts.sql` para cargar los datos de prueba, si procede.
5. Configurar las credenciales de conexión del backend.

### 5. Variables de entorno

Crear un archivo `backend/.env` con la configuración local. Ejemplo orientativo que deberá coincidir con `backend/config/`:

```dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nebritinder
DB_USER=nebritinder_app
DB_PASSWORD=TU_CONTRASENA_LOCAL
```

El usuario de MySQL debe existir y disponer de permisos sobre la base de datos correspondiente. No se deben utilizar credenciales reales en `.env.example`.

> [!IMPORTANT]
> Nunca subir el archivo `.env`, contraseñas, claves de API o datos personales reales a GitHub. Mantener el archivo `.env.example` únicamente con valores de ejemplo.

### 6. Ejecutar el proyecto

Abrir dos terminales independientes en VS Code. Una vez configurados los scripts de desarrollo en ambos `package.json`:

| Terminal 1 · Backend | Terminal 2 · Frontend |
| :--- | :--- |
| `cd backend` | `cd frontend` |
| `pnpm run dev` | `pnpm run dev` |

Los puertos previstos son `3000` para Express y `5173` para Vite. Consultar la salida de las terminales para conocer las direcciones reales.

Si el script `dev` todavía no existe, ejecutar `pnpm run` para consultar los scripts disponibles y utilizar el que corresponda. Si el backend utiliza `app.js` como punto de entrada, también podrá iniciarse con `node app.js` cuando esté implementado.

## 🔐 Privacidad y seguridad

La privacidad es uno de los requisitos principales de NebriTinder. El diseño del proyecto contempla:

- Almacenamiento seguro de contraseñas mediante hash, nunca en texto plano.
- Autenticación y comprobación de permisos desde el backend.
- Validación de datos recibidos por la API.
- Control de visibilidad y consentimiento del usuario.
- Geolocalización aproximada y temporal, sin seguimiento continuo ni exposición de coordenadas exactas a otros usuarios.
- Bloqueo y denuncia de comportamientos inapropiados.
- Minimización de datos personales y uso exclusivo de datos ficticios en las pruebas.

Estas medidas son objetivos de diseño que deberán implementarse y verificarse durante el desarrollo; no constituyen una certificación de seguridad ni de cumplimiento normativo.

## 📋 Roadmap

Plan de desarrollo orientativo. Se marcarán las tareas a medida que se completen y se validen en el repositorio.

- [x] Definición de la idea y propuesta de valor.
- [x] Estudio inicial de oportunidad y viabilidad.
- [x] Creación del repositorio y estructura principal.
- [ ] Configuración de los entornos frontend y backend.
- [ ] Diseño e implementación de la base de datos.
- [ ] Registro, autenticación y gestión de perfiles.
- [ ] Descubrimiento, likes, matches y mensajería.
- [ ] Funciones de privacidad, bloqueo y denuncia.
- [ ] Conexión a ciegas.
- [ ] Minimapa de proximidad.
- [ ] Suscripciones y servicios adicionales.
- [ ] Integración, pruebas y documentación final.
- [ ] Presentación del proyecto.

## 🤝 Metodología de trabajo

Para facilitar el desarrollo colaborativo, se propone utilizar ramas independientes y realizar la integración de los cambios antes de incorporarlos a la versión estable.

| Rama | Finalidad |
| :--- | :--- |
| `main` | Versión estable del proyecto. |
| `develop` | Integración y pruebas de nuevas funcionalidades. |
| `feature/...` | Desarrollo de una funcionalidad concreta. |
| `fix/...` | Corrección de errores. |

Ejemplo de flujo de trabajo para desarrollar una nueva funcionalidad, una vez creada la rama `develop`:

```bash
git switch develop
git pull origin develop
git switch -c feature/login

# Realizar los cambios necesarios

git add .
git commit -m "feat: implement login"
git push -u origin feature/login
```

Después, abrir una **Pull Request** hacia `develop` para revisar e integrar los cambios.

### Convención de commits

| Prefijo | Uso | Ejemplo |
| :--- | :--- | :--- |
| `feat` | Nueva funcionalidad | `feat: add user profile` |
| `fix` | Corrección de un error | `fix: validate login data` |
| `docs` | Documentación | `docs: update README` |
| `style` | Formato del código sin cambios funcionales | `style: format profile component` |
| `refactor` | Reorganización del código | `refactor: separate database config` |
| `chore` | Mantenimiento del proyecto | `chore: update dependencies` |

## 👥 Equipo

<div align="center">

### LDBack · Tech & Development

**2.º de Desarrollo de Aplicaciones Web · Curso 2026/2027**

| Integrantes |
| :---: |
| Daniel Largo Marulanda |
| Pedro Rodríguez Martínez |
| Gonzalo Moreno Mayoral |

</div>

## 📚 Documentación

La documentación técnica y funcional del proyecto se irá incorporando al directorio `docs/`:

- Informe de oportunidad y viabilidad.
- Especificación de requisitos funcionales y no funcionales.
- Casos de uso.
- Diagrama entidad-relación y modelo relacional.
- Documentación de la API REST.
- Manual de instalación y pruebas.

---

<div align="center">

**NebriTinder · LDBack**

*Conecta de verdad. Más allá de las apariencias.*

Proyecto académico en desarrollo · 2026/2027

</div>
